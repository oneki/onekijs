import { Property } from 'csstype';
import { SizePropertyTheme, TLength } from '../../styles/typings';
import { TimerService } from './TimerService';

export type TimerOptions = {
  /**
   * The total duration of the countdown, in milliseconds (a full circle). Required without a `controller`
   */
  timeMs: number;
  /**
   * The remaining time at the start, in milliseconds
   *
   * @defaultValue timeMs
   */
  ttlMs?: number;
};

export type TimerProps = Partial<TimerOptions> & {
  /**
   * Starts the countdown when the timer is mounted
   *
   * @defaultValue true
   */
  autoStart?: boolean;
  className?: string;
  /**
   * A controller created by `useTimerController`: it holds the state of the countdown (`timeMs` and `ttlMs` of the
   * timer are then ignored). Without it, the timer creates its own from `timeMs` and `ttlMs`
   */
  controller?: TimerService;
  /**
   * Formats the label displayed in the circle. Receives the remaining time and the total duration in milliseconds.
   * By default, the remaining seconds, rounded up
   *
   * @defaultValue (ttlMs) => Math.ceil(ttlMs / 1000)
   */
  format?: (ttlMs: number, timeMs: number) => string | number;
  /**
   * The height of the timer: a size of the theme or a CSS length
   *
   * @defaultValue '28px'
   */
  height?: SizePropertyTheme | Property.Height<TLength>;
  /**
   * The thickness of the circle (SVG stroke width, the circle is drawn in a 120 x 120 box)
   *
   * @defaultValue '14px'
   */
  thickness?: Property.StrokeWidth<TLength>;
  /**
   * The width of the timer: a size of the theme or a CSS length
   *
   * @defaultValue '28px'
   */
  width?: SizePropertyTheme | Property.Width<TLength>;
};

export type TimerState = {
  status?: 'started' | 'stopped';
  timeMs: number;
  ttlMs: number;
};

export type UseTimerController = (props: TimerOptions) => TimerService;
