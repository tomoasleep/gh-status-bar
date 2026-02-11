import { useEffect, useRef } from 'react';

export function useAutoRefresh(callback: () => void, interval: number, enabled: boolean = true): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!enabled || interval <= 0) {
      return;
    }

    const id = setInterval(() => {
      callbackRef.current();
    }, interval * 1000);

    return () => {
      clearInterval(id);
    };
  }, [interval, enabled]);
}
