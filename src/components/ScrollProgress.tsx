import { useEffect, useState } from 'react';

export const ScrollProgress: React.FC = () => {
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    let frame = 0;

    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const scrollHeight = Math.max(doc.scrollHeight, document.body.scrollHeight);
      const clientHeight = window.innerHeight || doc.clientHeight;
      const scrollRange = Math.max(scrollHeight - clientHeight, 0);
      const nextRatio = scrollRange > 0 ? Math.min(Math.max(scrollTop / scrollRange, 0), 1) : 0;
      setProgressPct(Number.isFinite(nextRatio) ? nextRatio * 100 : 0);
      frame = 0;
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="fixed left-0 right-0 top-0 z-[55] h-1 bg-[#120f1c]" aria-hidden>
      <div
        className="h-full bg-pulse"
        style={{ width: `${progressPct}%`, transition: 'width 120ms linear' }}
      />
    </div>
  );
};
