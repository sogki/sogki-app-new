import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '../lib/siteData';
import { projectHref } from '../lib/siteData';
import { toSogkiImageProxyUrl } from '../utils/imageLinks';
import ProjectStatusBadge from './ProjectStatusBadge';

type WorkBrowserProps = {
  projects: Project[];
};

function ProjectLinks({ project }: { project: Project }) {
  const caseStudy = projectHref(project);
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      {project.show_demo_link && project.demo && (
        <a
          href={project.demo}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-solid inline-flex items-center gap-1 px-3 py-2 text-xs"
        >
          Visit site
          <ArrowUpRight size={14} />
        </a>
      )}
      {caseStudy && (
        <Link to={caseStudy} className="btn-ghost px-3 py-2 text-xs">
          Case study
        </Link>
      )}
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost px-3 py-2 text-xs"
        >
          GitHub
        </a>
      )}
    </div>
  );
}

function ProjectMedia({
  project,
  preferScreenshot,
}: {
  project: Project;
  preferScreenshot?: boolean;
}) {
  const shot =
    preferScreenshot && project.screenshots[0]
      ? project.screenshots[0]
      : project.hero_image_url ?? project.screenshots[0] ?? null;

  if (!shot) {
    return (
      <div className="flex aspect-[16/10] flex-col justify-end bg-[#12121a] p-6">
        {project.title_jp && <p className="font-jp text-lg text-white/45">{project.title_jp}</p>}
        <p className="mt-2 font-display text-3xl text-paper">{project.title}</p>
      </div>
    );
  }

  return (
    <img
      src={toSogkiImageProxyUrl(shot)}
      alt=""
      className="aspect-[16/10] w-full object-cover object-top"
      data-raw-src={shot}
      onError={(event) => {
        const img = event.target as HTMLImageElement;
        const raw = img.dataset.rawSrc;
        if (raw && img.src !== raw) {
          img.src = raw;
          return;
        }
        img.style.display = 'none';
      }}
    />
  );
}

function MainPlate({ project }: { project: Project }) {
  return (
    <article className="border border-white/12 bg-[#0b0b10]">
      <ProjectMedia project={project} />
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-3">
          <ProjectStatusBadge status={project.status} />
          {project.title_jp && (
            <p className="font-jp text-base text-white/45">{project.title_jp}</p>
          )}
        </div>
        <h3 className="font-display mt-3 text-3xl tracking-tight text-paper sm:text-4xl">
          {project.title}
        </h3>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/55">
          {project.tagline ?? project.description}
        </p>
        {(project.status === 'offline' || project.status === 'ceased') && project.status_note && (
          <p className="mt-3 text-sm text-white/35">{project.status_note}</p>
        )}
        {project.technologies.length > 0 && (
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-white/35">
            {project.technologies.join(' · ')}
          </p>
        )}
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

function Spine({
  project,
  open,
  onOpen,
  reduceMotion,
}: {
  project: Project;
  open: boolean;
  onOpen: () => void;
  reduceMotion: boolean | null;
}) {
  const widthClass = open
    ? 'w-full md:w-[min(28rem,42vw)]'
    : 'w-full md:w-14';

  return (
    <div
      className={`shrink-0 overflow-hidden border border-white/12 bg-[#0b0b10] transition-[width] ${
        reduceMotion ? '' : 'duration-300'
      } ${widthClass}`}
      onMouseEnter={onOpen}
      onFocusCapture={onOpen}
    >
      {!open ? (
        <button
          type="button"
          onClick={onOpen}
          className="flex h-48 w-full flex-col items-center justify-end gap-3 px-2 py-4 md:h-72"
          aria-label={`Open ${project.title}`}
        >
          <span className="spine-tilt writing-mode-vertical font-display text-sm tracking-wide text-paper [writing-mode:vertical-rl]">
            {project.title}
          </span>
        </button>
      ) : (
        <div className="min-w-0">
          <ProjectMedia project={project} preferScreenshot={project.screenshots.length > 0} />
          <div className="p-4 sm:p-5">
            <ProjectStatusBadge status={project.status} />
            <h3 className="font-display mt-2 text-2xl tracking-tight text-paper">{project.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/55">
              {project.tagline ?? project.description}
            </p>
            {project.technologies.length > 0 && (
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-white/35">
                {project.technologies.join(' · ')}
              </p>
            )}
            <ProjectLinks project={project} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function WorkBrowser({ projects }: WorkBrowserProps) {
  const reduceMotion = useReducedMotion();
  const { main, spines } = useMemo(() => {
    const mainProject = projects.find((p) => p.tier === 'main') ?? projects[0];
    const rest = projects.filter((p) => p.id !== mainProject?.id);
    return { main: mainProject, spines: rest };
  }, [projects]);

  const [openId, setOpenId] = useState<string | null>(spines[0]?.id ?? null);

  if (!main) return null;

  return (
    <div
      className="space-y-8"
      onKeyDown={(event) => {
        if (spines.length === 0) return;
        const ids = spines.map((p) => p.id);
        const current = openId ? ids.indexOf(openId) : 0;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          const next = ids[(current + 1) % ids.length];
          if (next) setOpenId(next);
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          const prev = ids[(current - 1 + ids.length) % ids.length];
          if (prev) setOpenId(prev);
        }
      }}
    >
      <MainPlate project={main} />

      {spines.length > 0 && (
        <>
          {/* Desktop shelf */}
          <div
            className="hidden gap-2 overflow-x-auto pb-2 md:flex"
            role="list"
            aria-label="Project shelf"
          >
            {spines.map((project) => (
              <div key={project.id} role="listitem">
                <Spine
                  project={project}
                  open={openId === project.id}
                  onOpen={() => setOpenId(project.id)}
                  reduceMotion={reduceMotion}
                />
              </div>
            ))}
          </div>

          {/* Mobile: open stack */}
          <ul className="space-y-4 md:hidden">
            {spines.map((project) => (
              <li key={project.id} className="border border-white/12 bg-[#0b0b10]">
                <ProjectMedia project={project} />
                <div className="p-4">
                  <ProjectStatusBadge status={project.status} />
                  <h3 className="font-display mt-2 text-2xl text-paper">{project.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">
                    {project.tagline ?? project.description}
                  </p>
                  {project.technologies.length > 0 && (
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-white/35">
                      {project.technologies.join(' · ')}
                    </p>
                  )}
                  <ProjectLinks project={project} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
