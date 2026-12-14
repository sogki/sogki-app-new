import { useEffect, useState } from 'react';
import { BayerWash } from '../../poster/BayerWash';
import { formatTime, greetingForHour } from '../../../lib/lifeDashboard/format';

type LifeWelcomeProps = {
  displayName: string;
};

export default function LifeWelcome({ displayName }: LifeWelcomeProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const greeting = greetingForHour(now.getHours());
  const dateLabel = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      data-widget-id="welcome"
      className="relative overflow-hidden border border-mist/30 bg-void p-5 sm:p-7"
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 opacity-50" aria-hidden>
        <BayerWash variant="corner" resolution={64} opacity={0.75} />
      </div>

      <div className="relative">
        <p className="font-micro text-mist/80">Dashboard</p>
        <h1 className="font-display mt-3 text-3xl text-ink sm:text-4xl">
          {greeting}, {displayName}.
        </h1>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-white/60">
          <span>{dateLabel}</span>
          <span className="font-mono tabular-nums text-mist">{formatTime(now)}</span>
        </div>
      </div>
    </div>
  );
}
