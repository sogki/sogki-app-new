import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { projectHref, sortWorkProjects } from '../lib/siteData';
import ProjectStatusBadge from '../components/ProjectStatusBadge';
import type { ProjectStatus } from '../lib/projectTypes';
import { BayerWash } from '../components/poster/BayerWash';
import { LoadingBlock } from '../components/poster/LoadingBlock';
import { toSogkiImageProxyUrl } from '../utils/imageLinks';

const FILTERS: { id: 'all' | ProjectStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live' },
  { id: 'closed_beta', label: 'Beta' },
  { id: 'offline', label: 'Offline' },
  { id: 'ceased', label: 'Ceased' },
];

const filterBtn =
  'inline-flex min-w-[4.5rem] items-center justify-center border border-mist/35 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors';

function ProjectImage({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={toSogkiImageProxyUrl(src)}
      alt={alt}
      className="aspect-[16/10] w-full object-cover"
      loading="lazy"
      data-raw-src={src}
      onError={(event) => {
        const el = event.currentTarget;
        const raw = el.dataset.rawSrc;
        if (raw && el.src !== raw) el.src = raw;
      }}
    />
  );
}

export function ProjectsIndexPage() {
  const { projects, isLoading } = useSiteData();
  const [filter, setFilter] = useState<'all' | ProjectStatus>('all');

  const filtered = useMemo(() => {
    const ordered = sortWorkProjects(projects);
    if (filter === 'all') return ordered;
    return ordered.filter((project) => project.status === filter);
  }, [projects, filter]);

  return (
    <section className="relative z-20 min-h-screen overflow-hidden bg-void px-5 pb-16 pt-24 sm:px-8">
      <div className="pointer-events-none absolute -right-10 top-16 h-[42vmin] w-[42vmin] opacity-55">
        <BayerWash variant="corner" resolution={100} opacity={0.8} />
      </div>
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-[36vmin] w-[36vmin] scale-[-1] opacity-40">
        <BayerWash variant="corner" resolution={90} opacity={0.75} />
      </div>

      <div className="relative mx-auto max-w-[1100px]">
        <Link to="/" className="btn-ghost mb-10 inline-flex items-center gap-2">
          <ArrowLeft size={16} strokeWidth={2.25} />
          Back home
        </Link>

        <header className="mx-auto mb-10 max-w-2xl text-center">
          <p className="font-micro text-mist/80">01 / PROJECTS</p>
          <div className="relative mx-auto mt-5 inline-block">
            <span className="font-jp-stamp pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-base tracking-[0.18em] text-[#5b21b6] sm:text-lg">
              プロジェクト
            </span>
            <h1 className="font-display relative text-4xl leading-[0.9] text-ink sm:text-5xl md:text-6xl">
              Projects
            </h1>
          </div>
          <p className="mx-auto mt-5 max-w-xl text-base text-white/65">
            The full archive of shipped, paused, and retired work.
          </p>
        </header>

        <div className="mb-10 flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Filter by status">
          {FILTERS.map((item) => {
            const selected = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(item.id)}
                className={`${filterBtn} ${selected ? 'bg-panel text-ink' : 'bg-void text-white/60 hover:border-mist hover:text-ink'}`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <LoadingBlock label="Loading projects…" />
        ) : filtered.length === 0 ? (
          <div className="border border-mist/30 bg-void px-6 py-16 text-center">
            <p className="font-display text-2xl text-ink">Nothing in this filter</p>
            <p className="mt-2 text-sm text-white/55">Try another status, or view the full archive.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filtered.map((project, index) => {
              const href = projectHref(project);
              const image = project.hero_image_url ?? project.screenshots[0];
              const body = (
                <>
                  {image && (
                    <div className="border-b border-mist/20 bg-[#090812]">
                      <ProjectImage src={image} alt="" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col px-5 py-5">
                    <div className="flex items-center justify-between gap-3">
                      <ProjectStatusBadge status={project.status} />
                      <span className="font-mono text-[10px] text-white/40">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h2 className="font-display mt-3 text-2xl leading-tight text-ink">{project.title}</h2>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/65">
                      {project.tagline ?? project.description}
                    </p>
                    {href && (
                      <span className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
                        Case study
                        <ArrowRight size={16} strokeWidth={2.25} />
                      </span>
                    )}
                  </div>
                </>
              );

              if (!href) {
                return (
                  <article key={project.id} className="flex h-full flex-col border border-mist/30 bg-void">
                    {body}
                  </article>
                );
              }

              return (
                <Link
                  key={project.id}
                  to={href}
                  className="group flex h-full flex-col border border-mist/30 bg-void transition-colors hover:bg-panel"
                >
                  {body}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
