import { useCallback, useEffect, useRef, useState } from 'react';

type UseAutoCycleOptions = {
  length: number;
  intervalMs?: number;
  enabled?: boolean;
};

/** Advances an index on a timer. Progress updates are throttled to avoid 60fps React churn. */
export function useAutoCycle({ length, intervalMs = 5000, enabled = true }: UseAutoCycleOptions) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden'
  );
  const startRef = useRef(Date.now());
  const pausedAtRef = useRef(0);
  const lastProgressEmitRef = useRef(0);

  const safeLength = Math.max(length, 1);
  const running = enabled && !paused && !tabHidden;

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    setIndex((current) => (current >= safeLength ? 0 : current));
  }, [safeLength]);

  useEffect(() => {
    startRef.current = Date.now();
    lastProgressEmitRef.current = 0;
    setProgress(0);
  }, [index, safeLength, intervalMs]);

  useEffect(() => {
    if (!enabled || safeLength <= 1) {
      setProgress(0);
      return;
    }

    if (!running) {
      pausedAtRef.current = Date.now();
      return;
    }

    if (pausedAtRef.current) {
      startRef.current += Date.now() - pausedAtRef.current;
      pausedAtRef.current = 0;
    }

    let frame = 0;
    const tick = () => {
      const now = Date.now();
      const elapsed = now - startRef.current;
      const nextProgress = Math.min(elapsed / intervalMs, 1);

      if (
        nextProgress >= 1 ||
        now - lastProgressEmitRef.current >= 100 ||
        lastProgressEmitRef.current === 0
      ) {
        lastProgressEmitRef.current = now;
        setProgress(nextProgress);
      }

      if (elapsed >= intervalMs) {
        setIndex((current) => (current + 1) % safeLength);
        return;
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [enabled, intervalMs, running, safeLength, index]);

  const select = useCallback(
    (next: number) => {
      setIndex(((next % safeLength) + safeLength) % safeLength);
    },
    [safeLength]
  );

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => setPaused(false), []);

  return {
    index,
    progress,
    paused,
    select,
    pause,
    resume,
    setPaused,
  };
}
