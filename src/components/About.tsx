import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Layers, Palette, Sparkles } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { getString } from '../lib/siteContent';
import { clipReveal, sectionViewport, smoothEase } from '../lib/motionPresets';
import { BayerWash } from './poster/BayerWash';

const focusAreas = [
  {
    id: 'binderly',
    icon: <Sparkles size={18} />,
    title: 'Building Binderly',
    body: 'My passion project — a Pokémon TCG home for binders, pricing, and collection care. Closed beta.',
    meta: ['Closed beta', 'TCG', 'Collectors'],
  },
  {
    id: 'arcpedia',
    icon: <Layers size={18} />,
    title: 'Shipping ARCPedia',
    body: 'Live companion tooling for Arc Raiders — maps, items, events, and the workflows players actually need.',
    meta: ['Live', 'Maps', 'Raid intel'],
  },
  {
    id: 'craft',
    icon: <Palette size={18} />,
    title: 'Design & Frontend',
    body: 'Interfaces with personality — branded UI, motion, and graphic design work alongside code.',
    meta: ['UI systems', 'Motion', 'Brand'],
  },
];

export const About: React.FC = () => {
  const { siteContent } = useSiteData();
  const [activeId, setActiveId] = useState(focusAreas[0]!.id);
  const [paused, setPaused] = useState(false);
  const activeIndex = focusAreas.findIndex((item) => item.id === activeId);
  const active = focusAreas[activeIndex] ?? focusAreas[0]!;
  const jp = getString(siteContent, 'about.section_title_jp', '私について');

  useEffect(() => {
    if (paused) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setActiveId((current) => {
        const index = focusAreas.findIndex((item) => item.id === current);
        const next = focusAreas[(index + 1) % focusAreas.length]!;
        return next.id;
      });
    }, 4200);

    return () => window.clearInterval(timer);
  }, [paused]);

  const select = (id: string) => {
    setActiveId(id);
    setPaused(true);
  };

  const step = (delta: number) => {
    const next = focusAreas[(activeIndex + delta + focusAreas.length) % focusAreas.length]!;
    select(next.id);
  };

  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full max-w-md opacity-30 lg:opacity-40">
        <BayerWash variant="corner" resolution={120} opacity={0.75} />
      </div>

      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-16">
        <div className="hidden lg:block">
          <p className="section-rail sticky top-32 text-sm text-mist">{jp}</p>
        </div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={sectionViewport}
          variants={clipReveal}
        >
          <p className="font-jp text-base text-mist lg:hidden">{jp}</p>
          <p className="font-micro mt-2 text-mist/80">02 / ABOUT</p>
          <h2 className="font-display mt-3 text-5xl text-ink sm:text-6xl md:text-7xl">
            {getString(siteContent, 'about.section_title', 'About Me')}
          </h2>

          <div className="mt-8 max-w-xl space-y-5 text-base leading-relaxed text-white/75 sm:text-lg">
            <p>
              I'm Sogki — or just Jay. I'm a software engineer and designer who gets restless unless
              I'm building something I actually care about.
            </p>
            <p>
              I grew up between games, collecting, and online communities, so that's where my work
              naturally lands. I like products with taste — sharp UI, clear purpose, and enough depth
              that people come back.
            </p>
            <p>
              The through-line is ARCPedia, Binderly, and RankTheGlobe: different chapters, same
              instinct to ship tools for players, collectors, and crowds that need something better
              than a spreadsheet.
            </p>
            <Link to="/about" className="btn-ghost mt-2 inline-flex items-center gap-2">
              Full journey & stack
              <ArrowRight size={14} />
            </Link>
          </div>
        </motion.div>

        <div
          className="relative z-10 border border-mist/25 bg-void/95 p-4 sm:p-5 lg:pt-6"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="font-micro text-[#ddd6fe]">Current focus</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                className="inline-flex h-9 w-9 items-center justify-center border border-mist/40 bg-panel text-ink hover:border-mist hover:text-mist"
                aria-label="Previous focus"
              >
                <ChevronLeft size={18} strokeWidth={2.25} />
              </button>
              <span className="font-micro text-white/80">
                {String(activeIndex + 1).padStart(2, '0')} / {String(focusAreas.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => step(1)}
                className="inline-flex h-9 w-9 items-center justify-center border border-mist/40 bg-panel text-ink hover:border-mist hover:text-mist"
                aria-label="Next focus"
              >
                <ChevronRight size={18} strokeWidth={2.25} />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1 border-l border-mist/40" role="tablist" aria-label="Current focus">
            {focusAreas.map((area, index) => {
              const selected = activeId === area.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => select(area.id)}
                  onMouseEnter={() => setActiveId(area.id)}
                  className={`relative -ml-px border-l-2 px-4 py-3.5 text-left transition-colors ${
                    selected
                      ? 'border-mist bg-[#161222] text-ink'
                      : 'border-transparent text-white/75 hover:border-mist/60 hover:bg-[#120f1c] hover:text-ink'
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-ink">{area.title}</span>
                    <span className="font-micro text-white/65">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </span>
                  {selected && (
                    <motion.span
                      layoutId="about-focus-bar"
                      className="absolute inset-y-0 left-0 w-0.5 bg-pulse"
                      transition={{ duration: 0.28, ease: smoothEase }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 h-0.5 overflow-hidden bg-mist/15">
            <motion.div
              key={`${active.id}-${paused ? 'paused' : 'run'}`}
              className="h-full bg-pulse"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={paused ? { duration: 0 } : { duration: 4.2, ease: 'linear' }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              role="tabpanel"
              initial={{ opacity: 0, y: 12, clipPath: 'inset(8% 0 0 0)' }}
              animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0)' }}
              exit={{ opacity: 0, y: -8, clipPath: 'inset(0 0 12% 0)' }}
              transition={{ duration: 0.32, ease: smoothEase }}
              className="mt-5 border border-mist/35 bg-panel p-5 sm:p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="border border-mist/40 bg-void p-2.5 text-mist">{active.icon}</span>
                <div>
                  <h3 className="font-display text-xl text-ink sm:text-2xl">{active.title}</h3>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-white/85 sm:text-base">{active.body}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {active.meta.map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default About;
