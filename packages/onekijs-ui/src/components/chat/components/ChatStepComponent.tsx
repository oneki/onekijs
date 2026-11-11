import React, { FC, KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { addClassname } from '../../../utils/style';
import { chatStepDuration, formatChatDuration, lastChatSentence } from '../activityUtil';
import { useChatConfig } from '../ChatContext';
import { useNow } from '../hooks/useNow';
import { ChatStepProps } from '../typings';
import { resolveToolIcon, resolveToolLabel } from '../util';
import { renderResolvedToolIcon, renderStepKindIcon } from './renderChatIcon';

const ICON_PROPS = { width: '15px', height: '15px', color: 'inherit' };
const PREVIEW_INTERVAL_MS = 1500;

const GLYPHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M17 7 7 17M7 7l10 10',
  minus: 'M6 12h12',
  warning: 'M12 9v4M12 17h.01M10.3 3.9 2.4 17.5a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
};

/**
 * A small decorative glyph (status badge of a step, icon of the summary of the activity)
 */
export const ChatGlyph: FC<{ name: keyof typeof GLYPHS; size?: number; width?: number }> = ({
  name,
  size = 12,
  width = 2.2,
}) => (
  <svg
    className="o-chat-glyph"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={GLYPHS[name]} />
  </svg>
);

const BADGES = { ok: 'check', error: 'cross', stopped: 'minus', requested: 'minus' } as const;

/**
 * The default renderer of a step of the activity: icon with its status, label, subject, summary, duration. A
 * reasoning step opens on click to show its text. Replaced by the `StepComponent` slot of `Chat`
 */
const ChatStepComponent: FC<ChatStepProps> = ({ step, className }) => {
  const config = useChatConfig();
  const { labels, reasoning, activity } = config;
  const running = step.status === 'running';
  const now = useNow(running);
  const panelId = useId();
  const pinned = useRef(true);

  // reasoning: the text opens on click; with `live`, it is open while it is written
  const expandable = step.kind === 'reasoning' && reasoning !== 'hidden' && !!step.text;
  const [toggle, setToggle] = useState<{ open: boolean; status: string } | undefined>();
  const defaultOpen = reasoning === 'live' && running;
  // a choice of the user is valid for the status in which it was made: the live text folds when the step ends
  const open: boolean = expandable && (toggle && toggle.status === step.status ? toggle.open : defaultOpen);
  const onToggle = (): void => {
    pinned.current = true;
    setToggle({ open: !open, status: step.status });
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle();
    }
  };

  // preview: the last sentence of the reasoning, refreshed at most every 1.5 s
  const previewing = reasoning === 'preview' && step.kind === 'reasoning' && running;
  const [preview, setPreview] = useState('');
  const lastPreviewAt = useRef(0);
  useEffect(() => {
    if (!previewing) return;
    const at = Date.now();
    if (at - lastPreviewAt.current < PREVIEW_INTERVAL_MS) return;
    const sentence = lastChatSentence(step.text);
    if (sentence !== '' && sentence !== preview) {
      lastPreviewAt.current = at;
      setPreview(sentence);
    }
  }, [previewing, now, step.text, preview]);

  // live text: stuck to the bottom unless the user scrolled up
  const fullRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = fullRef.current;
    if (open && el && pinned.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [open, step.text]);
  const onScroll = (): void => {
    const el = fullRef.current;
    if (el) {
      pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    }
  };

  // icon and label
  let icon: React.ReactNode;
  let label: string;
  let detail: string | undefined;
  if (step.kind === 'prep') {
    icon = renderStepKindIcon('prep', ICON_PROPS);
    label = typeof activity.prepStep === 'string' ? activity.prepStep : labels.prepStep;
  } else if (step.kind === 'reasoning') {
    icon = renderStepKindIcon('reasoning', ICON_PROPS);
    label = running ? labels.thinking : step.status === 'ok' ? labels.thought : labels.thinkingStopped;
  } else {
    const tool = step.tool ?? '';
    icon = renderResolvedToolIcon(resolveToolIcon(tool, config.tools, config.toolIcon), ICON_PROPS);
    label = resolveToolLabel(tool, config.tools, config.toolLabel);
    detail = step.subject;
  }

  const meta =
    step.kind === 'tool' ? step.summary || (step.status === 'stopped' ? labels.stopped : undefined) : undefined;
  const duration = activity.timers ? formatChatDuration(chatStepDuration(step, now)) : '';
  const badge = step.status === 'running' ? undefined : BADGES[step.status];

  const classes = [
    'o-chat-step',
    `o-chat-step-${step.kind}`,
    `o-chat-step-${step.status}`,
    running ? 'o-chat-step-active' : '',
    open ? 'o-chat-step-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const line = (
    <>
      <span className="o-chat-step-label">{label}</span>
      {detail ? <span className="o-chat-step-detail">{detail}</span> : null}
      {step.status === 'requested' ? (
        <span className="o-chat-step-detail o-chat-step-requested">{labels.requested}</span>
      ) : null}
      {step.status === 'error' ? <span className="o-chat-step-sr">{labels.failed(1)}</span> : null}
      {step.status === 'stopped' && step.kind !== 'reasoning' ? (
        <span className="o-chat-step-sr">{labels.stopped}</span>
      ) : null}
      {expandable ? <span className="o-chat-step-caret" aria-hidden="true" /> : null}
    </>
  );

  return (
    <div className={addClassname(classes, className)}>
      <span className="o-chat-step-icon" aria-hidden="true">
        {icon}
        {badge ? (
          <span className={`o-chat-step-badge o-chat-step-badge-${step.status}`}>
            <ChatGlyph name={badge} size={8} width={3} />
          </span>
        ) : null}
      </span>
      <div className="o-chat-step-body">
        {expandable ? (
          <div
            className="o-chat-step-line o-chat-step-toggle"
            role="button"
            tabIndex={0}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
            onKeyDown={onKeyDown}
          >
            {line}
          </div>
        ) : (
          <div className="o-chat-step-line">{line}</div>
        )}
        {previewing && preview ? (
          <div key={preview} className="o-chat-step-preview" aria-live="off">
            {preview}
          </div>
        ) : null}
        {meta ? (
          <div key={meta} className="o-chat-step-meta">
            {meta}
          </div>
        ) : null}
        {open ? (
          <div id={panelId} className="o-chat-step-panel">
            <div ref={fullRef} className="o-chat-step-full" onScroll={onScroll}>
              {step.text}
            </div>
          </div>
        ) : null}
      </div>
      {activity.timers ? <span className="o-chat-step-time">{duration}</span> : null}
    </div>
  );
};

export default ChatStepComponent;
