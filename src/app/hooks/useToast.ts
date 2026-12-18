import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseToastResult {
  message: string | null;
  showToast: (message: string) => void;
  dismiss: () => void;
}

/** Non-blocking toast state with a self-resetting timer. */
export function useToast(duration = 2600): UseToastResult {
  const [message, setMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    setMessage(null);
  }, []);

  const showToast = useCallback(
    (next: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setMessage(next);
      timerRef.current = setTimeout(() => {
        setMessage(null);
        timerRef.current = null;
      }, duration);
    },
    [duration]
  );

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return { message, showToast, dismiss };
}
