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
    title: 'Binderly',
    body: 'Pokémon TCG binders, pricing, set tracking. Closed beta. This is the one I won\'t shut up about.',
    meta: ['Closed beta', 'TCG'],
  },
  {
    id: 'arcpedia',
    icon: <Layers size={18} />,
    title: 'ARCPedia',
    body: 'Arc Raiders companion that\'s already live. Maps, items, events, raid planning.',
    meta: ['Live', 'Maps'],
  },
  {
    id: 'craft',
    icon: <Palette size={18} />,
    title: 'Design + frontend',
    body: 'I do the UI and the motion myself. Design isn\'t a handoff at the end.',
    meta: ['UI', 'Motion'],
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
              {getString(
                siteContent,
                'about.bio_1',
                "I'm Jay. Online I'm Sogki. I write code and design interfaces, usually for projects I actually want to use."
              )}
            </p>
            <p>
              {getString(
                siteContent,
                'about.bio_2',
                "Grew up on games, collecting cards, messing around on the internet. So that's what I build for. I care if the UI has taste and if people reopen the thing."
              )}
            </p>
            <p>
              {getString(
                siteContent,
                'about.bio_3',
                "ARCPedia and Binderly are the main ones right now. RankTheGlobe was too, until funding died. Same itch every time: build the tool so nobody lives in a spreadsheet."
              )}
            </p>
            <Link to="/about" className="btn-ghost mt-2 inline-flex items-center gap-2">
              Journey & stack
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
