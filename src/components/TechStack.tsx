import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Book, Cloud, Code2, Coffee, Database, Gamepad2, Music, Plane } from 'lucide-react';
import { smoothEase } from '../lib/motionPresets';
import { BayerWash } from './poster/BayerWash';

const techCategories = [
  {
    id: 'frontend',
    icon: <Code2 size={20} />,
    title: 'Frontend',
    titleJp: 'フロントエンド',
    blurb: 'Interfaces with personality — branded UI, motion, and product-facing craft.',
    technologies: ['React', 'React Native', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Framer Motion'],
  },
  {
    id: 'backend',
    icon: <Database size={20} />,
    title: 'Backend',
    titleJp: 'バックエンド',
    blurb: 'APIs, data models, and the systems that keep products reliable under load.',
    technologies: ['Node.js', 'MySQL', 'Rust', 'PostgreSQL', 'REST APIs'],
  },
  {
    id: 'tools',
    icon: <Cloud size={20} />,
    title: 'Tools & Platforms',
    titleJp: 'ツールとプラットフォーム',
    blurb: 'Shipping stack — auth, hosting, databases, and the day-to-day toolchain.',
    technologies: ['Supabase', 'Vercel', 'GitHub', 'PostgreSQL'],
  },
];

const personalInterests = [
  { id: 'caffeine', icon: <Coffee size={14} />, label: 'Caffeine Enthusiast', labelJp: 'カフェイン愛好家' },
  { id: 'music', icon: <Music size={14} />, label: 'Music Headbopper', labelJp: '音楽 頭を振る' },
  { id: 'gaming', icon: <Gamepad2 size={14} />, label: 'Gaming', labelJp: 'ゲーム' },
  { id: 'design', icon: <Book size={14} />, label: 'Designer', labelJp: 'デザイン' },
  { id: 'nomad', icon: <Plane size={14} />, label: 'Digital Nomad', labelJp: 'デジタルノマド' },
];

export const TechStack: React.FC = () => {
  const [activeId, setActiveId] = useState(techCategories[0]!.id);
  const [activeInterests, setActiveInterests] = useState<string[]>(['gaming', 'design']);
  const active = techCategories.find((item) => item.id === activeId) ?? techCategories[0]!;

  const toggleInterest = (id: string) => {
    setActiveInterests((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  return (
    <section id="tech-stack" className="relative mt-10 border-t border-mist/20 px-5 pb-16 pt-20 sm:mt-14 sm:px-8 sm:pb-20 sm:pt-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-void via-void/80 to-transparent" />
      <div className="pointer-events-none absolute inset-0">
        <BayerWash variant="leftFade" resolution={160} opacity={0.85} animate />
      </div>

      <div className="relative mx-auto max-w-[1100px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-micro text-mist/80">02 / STACK</p>
          <div className="relative mx-auto mt-5 inline-block">
            <span className="font-jp-stamp pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-base tracking-[0.14em] text-[#5b21b6] sm:text-lg">
              技術スタック
            </span>
            <h2 className="font-display relative text-4xl leading-[0.9] text-ink sm:text-5xl md:text-6xl">
              Tech stack
            </h2>
          </div>
          <p className="mx-auto mt-5 max-w-xl text-base text-white/65">
            Click a lane to focus it. Tap interests to pin what actually shapes how I build.
          </p>
        </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {personalInterests.map((interest) => {
              const on = activeInterests.includes(interest.id);
              return (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => toggleInterest(interest.id)}
                  aria-pressed={on}
                  className={`inline-flex items-center justify-center gap-2 border border-mist/35 px-4 py-2.5 text-sm transition-colors ${
                    on
                      ? 'bg-panel text-ink'
                      : 'bg-void text-white/60 hover:border-mist hover:text-ink'
                  }`}
                >
                  <span className={on ? 'text-mist' : 'text-white/45'}>{interest.icon}</span>
                  <span>{interest.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-2">
            <div
              className="grid min-h-[18rem] grid-rows-3 border border-mist/30 bg-void lg:min-h-[22rem]"
              role="tablist"
              aria-label="Tech categories"
            >
              {techCategories.map((category) => {
                const selected = activeId === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveId(category.id)}
                    onMouseEnter={() => setActiveId(category.id)}
                    className={`h-full border-b border-mist/20 px-5 py-4 text-left last:border-b-0 transition-colors ${
                      selected
                        ? 'bg-panel text-ink'
                        : 'bg-void text-white/65 hover:bg-panel hover:text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-mist">{category.icon}</span>
                      <span>
                        <span className="block text-sm font-medium">{category.title}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative min-h-[22rem]">
            <AnimatePresence mode="wait">
              <motion.article
                key={active.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: smoothEase }}
                className="absolute inset-0 flex flex-col border border-mist/30 bg-panel p-5 sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-micro text-mist/70">Focus</p>
                    <h3 className="font-display mt-2 text-3xl text-ink">{active.title}</h3>
                  </div>
                  <span className="border border-mist/35 bg-panel p-2.5 text-mist">{active.icon}</span>
                </div>
                <p className="mt-5 text-sm leading-relaxed text-white/70 sm:text-base">{active.blurb}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {active.technologies.map((tech) => (
                    <span key={tech} className="chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </motion.article>
            </AnimatePresence>
            </div>
          </div>
      </div>
    </section>
  );
};
