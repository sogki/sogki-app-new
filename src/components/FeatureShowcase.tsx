import { motion } from 'framer-motion';
import { Code2, Palette, Rocket, Shield, Sparkles, Zap } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { getString } from '../lib/siteContent';
import { fadeUp, sectionViewport } from '../lib/motionPresets';

const features = [
  {
    id: 'product-delivery',
    icon: <Palette size={22} />,
    title: 'Product-Led Frontend',
    description:
      'I design and build interfaces that are opinionated, branded, and conversion-aware, not just component demos.',
  },
  {
    id: 'live-data-systems',
    icon: <Zap size={22} />,
    title: 'Live Data Experiences',
    description:
      'ARCPedia demonstrates event tracking, map/data exploration, and practical utility workflows in production.',
  },
  {
    id: 'collector-products',
    icon: <Sparkles size={22} />,
    title: 'Collector-Focused Products',
    description:
      'Binderly TCG — my main project — brings binders, pricing, and discovery together for Pokémon collectors in closed beta.',
  },
  {
    id: 'full-stack-ownership',
    icon: <Rocket size={22} />,
    title: 'Full-Stack Ownership',
    description:
      'From database and API design to polished UI delivery, I handle complete product slices independently.',
  },
  {
    id: 'scalable-foundations',
    icon: <Shield size={22} />,
    title: 'Scalable Foundations',
    description:
      'I architect data models and app structure to support feature velocity without sacrificing maintainability.',
  },
  {
    id: 'execution-speed',
    icon: <Code2 size={22} />,
    title: 'Fast Iteration, High Polish',
    description:
      'I ship quickly, test with real users, and continuously refine based on behavior and feedback.',
  },
];

function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof features)[number];
  index: number;
}) {
  return (
    <article className="group flex w-[20rem] shrink-0 flex-col border border-mist/25 bg-panel p-6 transition-colors hover:border-mist/55 sm:w-[22rem]">
      <div className="mb-6 flex items-start justify-between">
        <span className="text-mist transition-transform group-hover:scale-110">{feature.icon}</span>
        <span className="font-micro text-mist/60">{String((index % features.length) + 1).padStart(2, '0')}</span>
      </div>
      <h3 className="font-display text-2xl text-ink">{feature.title}</h3>
      <p className="mt-5 text-sm leading-relaxed text-white/70">{feature.description}</p>
    </article>
  );
}

export const FeatureShowcase: React.FC = () => {
  const { siteContent } = useSiteData();
  const jp = getString(siteContent, 'features.section_title_jp', '私が提供するもの');
  const loop = [...features, ...features];

  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={sectionViewport}
          variants={fadeUp}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="font-jp text-base text-mist">{jp}</p>
            <p className="font-micro mt-2 text-mist/80">03 / PRACTICE</p>
            <h2 className="font-display mt-3 text-5xl text-ink sm:text-6xl md:text-7xl">
              {getString(siteContent, 'features.section_title', 'What I Bring')}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-white/65 lg:text-right">
            A comprehensive approach to building digital products that matter — hover to pause the rail.
          </p>
        </motion.div>
      </div>

      <div className="mt-12 overflow-hidden px-5 sm:px-8">
        <div className="animate-feature-marquee flex gap-4 py-1 sm:gap-5">
          {loop.map((feature, index) => (
            <FeatureCard key={`${feature.id}-${index}`} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};
