import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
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

const STATUS_FILTERS: Array<'All' | TimelineStatus> = [
  'All',
  'live',
  'closed-beta',
  'completed',
  'offline',
  'ceased',
  'milestone',
];

const events: TimelineEvent[] = [
  {
    year: '2026',
    title: 'ARCPedia',
    titleJp: 'ARCPedia',
    description: 'Arc Raiders companion. Live. Events, maps, 480+ items, raid planning.',
    hoverDetail: 'Still updating it against live game data.',
    tech: ['Next.js', 'PostgreSQL', 'Supabase', 'TypeScript'],
    url: 'https://arcraiders.50andbad.site',
    status: 'live',
  },
  {
    year: '2026',
    title: 'TikTok Live API',
    titleJp: 'TikTok Live API',
    description: 'REST API for live status, viewer counts, OAuth keys, and embed badges.',
    hoverDetail: 'Dev-facing. Rate limits + Discord login.',
    tech: ['TypeScript', 'REST', 'Discord OAuth'],
    url: 'https://api.50andbad.site',
    status: 'live',
  },
  {
    year: '2025',
    title: "50andBad's VOD Archive",
    titleJp: '50andBad VODアーカイブ',
    description: 'Creator VOD archive with admin tooling and a clean discovery UX.',
    tech: ['Next.js', 'PostgreSQL', 'Supabase'],
    url: 'https://50andbad.site',
    status: 'completed',
  },
  {
    year: '2025',
    title: 'Binderly TCG',
    titleJp: 'Binderly TCG',
    description: 'Main project. Pokémon collection platform: binders and pricing.',
    hoverDetail: 'Closed beta. Still the one I care about most.',
    tech: ['Next.js', 'PostgreSQL', 'TypeScript'],
    url: 'https://binderlytcg.com',
    status: 'closed-beta',
  },
  {
    year: '2025',
    title: 'RankTheGlobe',
    titleJp: '地球儀をランク付けする',
    description: 'Ranking product on web and mobile.',
    hoverDetail: 'Died when funding dried up at World Ranking Inc.',
    tech: ['React Native', 'Next.js', 'PostgreSQL'],
    status: 'ceased',
  },
  {
    year: '2025',
    title: 'Profiles After Dark',
    titleJp: 'プロフィールアフターダーク',
    description: 'Profile community. Hit 200+ users.',
    hoverDetail: 'Site is gone. Still proud I shipped it.',
    tech: ['Next.js', 'PostgreSQL'],
    status: 'offline',
  },
  {
    year: '2025',
    title: 'Marlow Marketing',
    titleJp: 'マーロウマーケティング',
    description: 'Client site for a marketing agency.',
    tech: ['React', 'TypeScript', 'Framer Motion'],
    url: 'https://marlowmarketing.org',
    status: 'completed',
  },
  {
    year: '2023',
    title: 'Full-Stack Journey',
    titleJp: 'フルスタックの旅',
    description: 'Went deep on React, Node, databases, cloud deploys.',
    status: 'milestone',
  },
  {
    year: '2020',
    title: 'Started Development',
    titleJp: '開発を開始',
    description: 'Started building stuff for real.',
    status: 'milestone',
  },
];

const filterBtn =
  'inline-flex min-w-[4.5rem] items-center justify-center border border-mist/35 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors';

function eventKey(event: TimelineEvent) {
  return `${event.year}-${event.title}`;
}

export const Timeline: React.FC = () => {
  const years = useMemo(
    () => ['All', ...Array.from(new Set(events.map((event) => event.year)))],
    []
  );
  const [yearFilter, setYearFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('All');
  const [activeKey, setActiveKey] = useState(eventKey(events[0]!));
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({});

  const filtered = useMemo(() => {
    return events.filter((event) => {
      if (yearFilter !== 'All' && event.year !== yearFilter) return false;
      if (statusFilter !== 'All' && event.status !== statusFilter) return false;
      return true;
    });
  }, [yearFilter, statusFilter]);

  const activeIndex = useMemo(() => {
    const idx = filtered.findIndex((event) => eventKey(event) === activeKey);
    return idx >= 0 ? idx : 0;
  }, [filtered, activeKey]);

  useEffect(() => {
    if (filtered.length === 0) {
      setActiveKey('');
      return;
    }
    if (!filtered.some((event) => eventKey(event) === activeKey)) {
      setActiveKey(eventKey(filtered[0]!));
    }
  }, [filtered, activeKey]);

  const seek = (delta: number) => {
    if (filtered.length === 0) return;
    const next = filtered[(activeIndex + delta + filtered.length) % filtered.length]!;
    const key = eventKey(next);
    setActiveKey(key);
    rowRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const jumpTo = (index: number) => {
    const event = filtered[index];
    if (!event) return;
    const key = eventKey(event);
    setActiveKey(key);
    rowRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const progress =
    filtered.length <= 1 ? 1 : activeIndex / Math.max(filtered.length - 1, 1);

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
            Projects, pauses, a couple hard lessons. Open a row if you want more.
          </p>
        </div>

        <div className="mt-10 space-y-4">
          <div
            className="flex flex-wrap items-center justify-center gap-2"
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

          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label="Filter by status"
          >
            {STATUS_FILTERS.map((status) => {
              const selected = statusFilter === status;
              const label = status === 'All' ? 'All status' : STATUS_LABEL[status];
              return (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setStatusFilter(status)}
                  className={`${filterBtn} ${
                    selected
                      ? 'border-mist bg-panel text-ink'
                      : 'bg-void text-white/60 hover:border-mist hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => seek(-1)}
              disabled={filtered.length === 0}
              className="inline-flex h-10 w-10 items-center justify-center border border-mist/40 bg-panel text-ink hover:border-mist disabled:opacity-40"
              aria-label="Previous entry"
            >
              <ChevronLeft size={18} strokeWidth={2.25} />
            </button>
            <p className="font-mono text-xs tabular-nums text-white/70">
              {filtered.length === 0
                ? '00 / 00'
                : `${String(activeIndex + 1).padStart(2, '0')} / ${String(filtered.length).padStart(2, '0')}`}
            </p>
            <button
              type="button"
              onClick={() => seek(1)}
              disabled={filtered.length === 0}
              className="inline-flex h-10 w-10 items-center justify-center border border-mist/40 bg-panel text-ink hover:border-mist disabled:opacity-40"
              aria-label="Next entry"
            >
              <ChevronRight size={18} strokeWidth={2.25} />
            </button>
          </div>

          <div className="w-full max-w-md">
            <div className="mb-2 flex items-center justify-between font-micro text-[10px] text-white/45">
              <span>SPINE</span>
              <span>{filtered[activeIndex]?.title ?? '—'}</span>
            </div>
            <div
              className="relative h-2 cursor-pointer border border-mist/30 bg-void"
              role="slider"
              aria-label="Seek timeline"
              aria-valuemin={0}
              aria-valuemax={Math.max(filtered.length - 1, 0)}
              aria-valuenow={activeIndex}
              tabIndex={0}
              onClick={(e) => {
                if (filtered.length === 0) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const t = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                jumpTo(Math.round(t * (filtered.length - 1)));
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') seek(-1);
                if (e.key === 'ArrowRight') seek(1);
              }}
            >
              <motion.div
                className="absolute inset-y-0 left-0 bg-pulse"
                animate={{ width: `${progress * 100}%` }}
                transition={{ duration: 0.28, ease: smoothEase }}
              />
              <div className="absolute inset-0 flex items-center justify-between px-0.5">
                {filtered.map((event, index) => {
                  const on = index === activeIndex;
                  return (
                    <button
                      key={eventKey(event)}
                      type="button"
                      aria-label={`Jump to ${event.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        jumpTo(index);
                      }}
                      className={`h-1.5 w-1.5 shrink-0 transition-colors ${
                        on ? 'bg-ink' : 'bg-mist/50 hover:bg-mist'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <ol className="mt-10 border-t border-mist/25">
          {filtered.length === 0 ? (
            <li className="border-b border-mist/20 px-4 py-8 text-center text-sm text-white/50 sm:px-5">
              Nothing in this filter. Try another year or status.
            </li>
          ) : (
            filtered.map((event, index) => {
              const key = eventKey(event);
              const open = activeKey === key;
              const canVisit =
                Boolean(event.url) && event.status !== 'offline' && event.status !== 'ceased';

              return (
                <li
                  key={key}
                  ref={(node) => {
                    rowRefs.current[key] = node;
                  }}
                  className="border-b border-mist/20"
                >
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
            })
          )}
        </ol>
      </div>
    </section>
  );
};
