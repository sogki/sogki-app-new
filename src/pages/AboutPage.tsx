import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Timeline } from '../components/Timeline';
import { TechStack } from '../components/TechStack';
import { BayerWash } from '../components/poster/BayerWash';

export function AboutPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-void pb-16 pt-24">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-10 top-24 h-[42vmin] w-[42vmin] opacity-55">
          <BayerWash variant="corner" resolution={100} opacity={0.8} animate={false} />
        </div>
        <div className="absolute -bottom-16 -left-12 h-[36vmin] w-[36vmin] scale-[-1] opacity-35">
          <BayerWash variant="corner" resolution={90} opacity={0.7} animate={false} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-void via-transparent to-void" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8">
        <Link to="/" className="btn-ghost mb-6 inline-flex items-center gap-2">
          <ArrowLeft size={16} strokeWidth={2.25} />
          Back home
        </Link>
      </div>

      <div className="relative z-10">
        <Timeline />
        <TechStack />
      </div>
    </div>
  );
}
