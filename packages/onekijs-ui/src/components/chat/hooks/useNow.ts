import { useEffect, useState } from 'react';

/**
 * The current time (`Date.now()`), refreshed every `intervalMs` while `active` is true. The component that calls the
 * hook renders again at each refresh. Nothing runs while `active` is false or on the server
 */
export const useNow = (active: boolean, intervalMs = 100): number => {
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!active) {
      return undefined;
    }
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [active, intervalMs]);

  return now;
};
