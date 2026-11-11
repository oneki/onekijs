import { useEffect, useRef, useState } from 'react';

/**
 * Options of `useSmoothText` (the resolved `smoothText` prop of the chat)
 */
export type SmoothTextOptions = {
  /**
   * The minimum number of characters displayed per second
   */
  minRate: number;
  /**
   * The share of the backlog displayed per second: the rate is `max(minRate, backlog * catchUp)` characters per second,
   * so that a large backlog is absorbed quickly
   */
  catchUp: number;
};

/**
 * The number of characters displayed after `dtMs` milliseconds, when `shown` characters are displayed and `target`
 * characters are available. The rate is `max(minRate, backlog * catchUp)` characters per second. Never goes backwards
 * and never exceeds `target`
 */
export const nextSmoothLength = (
  shown: number,
  target: number,
  dtMs: number,
  minRate: number,
  catchUp: number,
): number => {
  if (shown >= target) {
    return target;
  }
  if (!(dtMs > 0)) {
    return Math.max(0, shown);
  }
  const backlog = target - shown;
  const rate = Math.max(minRate, backlog * catchUp);
  return Math.min(target, Math.max(0, shown) + (rate * dtMs) / 1000);
};

// the longest gap between two frames taken into account (a hidden tab does not stop the clock)
const MAX_FRAME_MS = 250;

/**
 * The displayed text is updated at most every 40 ms (25 times per second)
 */
const COMMIT_MS = 40;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const readReducedMotion = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(REDUCED_MOTION_QUERY).matches
    : false;

const usePrefersReducedMotion = (): boolean => {
  const [reduced, setReduced] = useState<boolean>(readReducedMotion);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = () => setReduced(query.matches);
    onChange();
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
};

// a text cut between the two halves of a surrogate pair would display a broken character
const safeLength = (text: string, length: number): number => {
  if (length > 0 && length < text.length) {
    const code = text.charCodeAt(length - 1);
    if (code >= 0xd800 && code <= 0xdbff) {
      return length + 1;
    }
  }
  return length;
};

/**
 * Reveals `text` at a regular pace, like a typewriter that catches up with the text received: the characters displayed
 * follow `nextSmoothLength`, driven by `requestAnimationFrame`.
 *
 * - `streaming` is true while `text` still grows. Only a text that was streaming at mount (or that starts to stream
 *   later) is smoothed: a text that is already complete when the component mounts is displayed in full at once.
 * - `options` is `false` to display the text as it arrives. The same happens when the user prefers reduced motion.
 *
 * Returns the part of the text to display, and `catchingUp`, true while the text displayed is behind `text`
 */
export const useSmoothText = (
  text: string,
  streaming: boolean,
  options: false | SmoothTextOptions,
): { text: string; catchingUp: boolean } => {
  const reduced = usePrefersReducedMotion();
  const startedRef = useRef(streaming);
  if (streaming) {
    startedRef.current = true;
  }
  const smooth = options !== false && !reduced && startedRef.current;
  const minRate = options === false ? 0 : options.minRate;
  const catchUp = options === false ? 0 : options.catchUp;

  const [length, setLength] = useState<number>(() => (smooth ? 0 : text.length));
  const shownRef = useRef<number>(smooth ? 0 : text.length);
  const lastFrameRef = useRef<number>(0);
  const lastCommitRef = useRef<number>(0);
  const total = text.length;

  useEffect(() => {
    if (!smooth) {
      // everything is displayed at once: smoothing restarts from the end if it is enabled again
      shownRef.current = total;
      lastFrameRef.current = 0;
      return;
    }
    if (shownRef.current >= total) {
      lastFrameRef.current = 0;
      return;
    }
    let frame = 0;
    if (lastFrameRef.current === 0) {
      lastFrameRef.current = performance.now();
    }
    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - lastFrameRef.current, 0), MAX_FRAME_MS);
      lastFrameRef.current = now;
      const next = nextSmoothLength(shownRef.current, total, dt, minRate, catchUp);
      shownRef.current = next;
      // the text is rendered (and its Markdown parsed) at most every COMMIT_MS, not at every frame
      if (next >= total || now - lastCommitRef.current >= COMMIT_MS) {
        lastCommitRef.current = now;
        setLength(Math.floor(next));
      }
      if (next < total) {
        frame = requestAnimationFrame(tick);
      } else {
        lastFrameRef.current = 0;
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [smooth, total, minRate, catchUp]);

  if (!smooth) {
    return { text, catchingUp: false };
  }
  const visible = safeLength(text, Math.min(length, total));
  return { text: visible >= total ? text : text.slice(0, visible), catchingUp: visible < total };
};

export default useSmoothText;
