import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { smoothEase } from '../lib/motionPresets';
import { BayerWash } from './poster/BayerWash';

type TimelineStatus =
  | 'live'
  | 'closed-beta'
  | 'in-progress'
  | 'completed'
  | 'offline'
  | 'ceased'
  | 'milestone';

interface TimelineEvent {
  year: string;
  title: string;
  titleJp: string;
  description: string;
  hoverDetail?: string;
  tech?: string[];
  url?: string;
  status: TimelineStatus;
}

const STATUS_LABEL: Record<TimelineStatus, string> = {
  live: 'Live',
  'closed-beta': 'Closed Beta',
  'in-progress': 'In Progress',
  completed: 'Completed',
  offline: 'Offline',
  ceased: 'Ceased',
  milestone: 'Milestone',
};

const events: TimelineEvent[] = [
  {
    year: '2026',
    title: 'ARCPedia',
    titleJp: 'ARCPedia',
    description: 'Production Arc Raiders companion — events, maps, 480+ item database, raid planning.',
    hoverDetail: 'Actively maintained in production with live game data.',
    tech: ['Next.js', 'PostgreSQL', 'Supabase', 'TypeScript'],
    url: 'https://arcraiders.50andbad.site',
    status: 'live',
  },
  {
    year: '2026',
    title: 'TikTok Live API',
    titleJp: 'TikTok Live API',
    description: 'REST API for live status, viewer counts, OAuth keys, and embed badges.',
    hoverDetail: 'Developer-facing API with rate limits and Discord login.',
    tech: ['TypeScript', 'REST', 'Discord OAuth'],
    url: 'https://api.50andbad.site',
    status: 'live',
  },
  {
    year: '2025',
    title: "50andBad's VOD Archive",
    titleJp: '50andBad VODアーカイブ',
    description: 'Creator VOD archive with admin tooling and polished discovery UX.',
    tech: ['Next.js', 'PostgreSQL', 'Supabase'],
    url: 'https://50andbad.site',
    status: 'completed',
  },
  {
    year: '2025',
    title: 'Binderly TCG',
    titleJp: 'Binderly TCG',
    description: 'My main project — Pokémon collection platform with binders and pricing.',
    hoverDetail: 'Passion project currently in closed beta.',
    tech: ['Next.js', 'PostgreSQL', 'TypeScript'],
    url: 'https://binderlytcg.com',
    status: 'closed-beta',
  },
  {
    year: '2025',
    title: 'RankTheGlobe',
    titleJp: '地球儀をランク付けする',
    description: 'Full-stack role building rankings across web and mobile.',
    hoverDetail: 'Operations ceased due to funding at World Ranking Inc.',
    tech: ['React Native', 'Next.js', 'PostgreSQL'],
    status: 'ceased',
  },
  {
    year: '2025',
    title: 'Profiles After Dark',
    titleJp: 'プロフィールアフターダーク',
    description: 'Aesthetic profile community that reached 200+ users.',
    hoverDetail: 'Site is no longer live — kept here as a shipping milestone.',
    tech: ['Next.js', 'PostgreSQL'],
    status: 'offline',
  },
  {
    year: '2025',
    title: 'Marlow Marketing',
    titleJp: 'マーロウマーケティング',
    description: 'Client website — clean, responsive marketing agency presence.',
    tech: ['React', 'TypeScript', 'Framer Motion'],
    url: 'https://marlowmarketing.org',
    status: 'completed',
  },
  {
    year: '2023',
    title: 'Full-Stack Journey',
    titleJp: 'フルスタックの旅',
    description: 'Deepened skills across React, Node, databases, and cloud deployment.',
    status: 'milestone',
  },
  {
    year: '2020',
    title: 'Started Development',
    titleJp: '開発を開始',
    description: 'Began building digital products — design-led, user-focused engineering.',
    status: 'milestone',
  },
];

const filterBtn =
  'inline-flex min-w-[4.5rem] items-center justify-center border border-mist/35 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors';

export const Timeline: React.FC = () => {
  const years = useMemo(
    () => ['All', ...Array.from(new Set(events.map((event) => event.year)))],
    []
  );
  const [yearFilter, setYearFilter] = useState('All');
  const [activeKey, setActiveKey] = useState(`${events[0]!.year}-${events[0]!.title}`);

  const filtered = useMemo(
    () => (yearFilter === 'All' ? events : events.filter((event) => event.year === yearFilter)),
    [yearFilter]
  );

  return (
    <section className="relative px-5 pb-8 pt-12 sm:px-8 sm:pb-10 sm:pt-16">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full max-w-sm opacity-25">
        <BayerWash variant="corner" resolution={90} opacity={0.7} animate={false} />
      </div>

      <div className="relative mx-auto max-w-[1100px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-micro text-mist/80">01 / JOURNEY</p>
          <div className="relative mx-auto mt-5 inline-block">
            <span className="font-jp-stamp pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-base tracking-[0.18em] text-[#5b21b6] sm:text-lg">
              旅路
            </span>
            <h2 className="font-display relative text-4xl leading-[0.9] text-ink sm:text-5xl md:text-6xl">
              Journey
            </h2>
          </div>
          <p className="mx-auto mt-5 max-w-xl text-base text-white/65">
            Projects shipped, paused, and milestones along the way. Select an entry to open the detail.
          </p>
        </div>

        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
          role="tablist"
          aria-label="Filter by year"
        >
          {years.map((year) => {
            const selected = yearFilter === year;
            return (
              <button
                key={year}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setYearFilter(year)}
                className={`${filterBtn} ${
                  selected
                    ? 'border-mist bg-panel text-ink'
                    : 'bg-void text-white/60 hover:border-mist hover:text-ink'
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>

        <ol className="mt-10 border-t border-mist/25">
          {filtered.map((event, index) => {
            const key = `${event.year}-${event.title}`;
            const open = activeKey === key;
            const canVisit =
              Boolean(event.url) && event.status !== 'offline' && event.status !== 'ceased';

            return (
              <li key={key} className="border-b border-mist/20">
                <button
                  type="button"
                  onClick={() => setActiveKey(open ? '' : key)}
                  onMouseEnter={() => setActiveKey(key)}
                  className={`grid w-full grid-cols-[4.5rem_minmax(0,1fr)_1.5rem] items-start gap-4 px-4 py-5 text-left transition-colors sm:grid-cols-[5.5rem_minmax(0,1fr)_1.75rem] sm:gap-6 sm:px-5 ${
                    open ? 'bg-panel' : 'bg-void hover:bg-panel'
                  }`}
                  aria-expanded={open}
                >
                  <p className="font-mono text-sm tabular-nums text-mist">{event.year}</p>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-[10px] text-white/40">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-display text-xl text-ink sm:text-2xl">{event.title}</h3>
                      <span className="chip">{STATUS_LABEL[event.status]}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-white/70">{event.description}</p>
                  </div>
                  <ChevronDown
                    size={18}
                    strokeWidth={2.25}
                    className={`mt-1 justify-self-end text-mist/70 transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      key={`${key}-detail`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: smoothEase }}
                      className="overflow-hidden"
                    >
                      <div className="bg-panel px-4 pb-5 pt-1 sm:px-5 sm:pl-[calc(5.5rem+1.5rem)]">
                        {event.hoverDetail && (
                          <p className="border-l border-mist/40 pl-4 text-sm leading-relaxed text-white/75">
                            {event.hoverDetail}
                          </p>
                        )}
                        {event.tech && event.tech.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {event.tech.map((tech) => (
                              <span key={tech} className="chip">
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                        {canVisit && (
                          <a
                            href={event.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-solid mt-4 h-11 px-4 text-sm"
                          >
                            Visit site
                            <ExternalLink size={16} strokeWidth={2.25} />
                          </a>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
