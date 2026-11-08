import { useService } from 'onekijs-framework';
import { TimerService } from '../TimerService';
import { TimerState, UseTimerController } from '../typings';

/**
 * Creates the controller of a `Timer` (a `TimerService`): give it to the `controller` prop of the timer and drive the
 * countdown with `start()`, `stop()`, `reset()` and `setTTL(ttlMs)`. The component that calls the hook is re-rendered
 * every time the remaining time changes
 */
const useTimerController: UseTimerController = ({ timeMs, ttlMs }) => {
  const [_, service] = useService<TimerState, TimerService>(TimerService, {
    timeMs,
    ttlMs: ttlMs ?? timeMs,
  } as TimerState);

  return service;
};

export default useTimerController;
