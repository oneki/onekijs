export type Saga<Args extends any[] = any[]> = (...args: Args) => Iterator<any>;

/**
 * What happens when a saga is called while a previous call is still running (parameter of `@saga`).
 */
export enum SagaEffect {
  /** A new call cancels the running one: only the last call completes. */
  Latest = 'latest',
  /** Every call runs, in parallel. */
  Every = 'every',
  /** A call made while one is running is ignored. */
  Leading = 'leading',
  /** The saga runs at most once every `delay` ms. */
  Throttle = 'throttle',
  /** The saga runs once the calls stop for `delay` ms, with the arguments of the last call. */
  Debounce = 'debounce',
  /**
   * The calls are queued and run one after the other, in the order of the calls: a call made while one is running
   * waits for the end of the running one. No call is dropped. This is the effect of `@saga()` without parameter.
   */
  Serial = 'serial',
}
