import { useEffect, useRef } from 'react';

function formatTimecode(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  const frames = String(Math.floor((ms % 1000) / (1000 / 30))).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}:${frames}`;
}

type VhsTimecodeProps = {
  className?: string;
};

/** Updates the DOM directly so running clocks don't thrash React. */
export function VhsTimecode({ className = '' }: VhsTimecodeProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const startedRef = useRef(Date.now());

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = ref.current;
    if (!el) return;

    const paint = () => {
      el.textContent = formatTimecode(Date.now() - startedRef.current);
    };

    paint();
    if (reduceMotion) return;

    const id = window.setInterval(paint, 250);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span
      ref={ref}
      className={`font-mono tabular-nums tracking-wider text-[#c4b5fd]/90 ${className}`}
    >
      00:00:00:00
    </span>
  );
}
