import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowRight, ExternalLink, Github } from 'lucide-react';
import { fetchProjectBySlug, fetchProjects, sortWorkProjects } from '../lib/siteData';
import type { Project } from '../lib/siteData';
import ProjectStatusBadge from '../components/ProjectStatusBadge';
import { BayerWash } from '../components/poster/BayerWash';
import { LoadingBlock } from '../components/poster/LoadingBlock';
import { toSogkiImageProxyUrl } from '../utils/imageLinks';

function ProjectHero({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={toSogkiImageProxyUrl(src)}
      alt={alt}
      className="mx-auto max-h-[520px] w-full object-contain"
      data-raw-src={src}
      onError={(event) => {
        const el = event.currentTarget;
        const raw = el.dataset.rawSrc;
        if (raw && el.src !== raw) el.src = raw;
      }}
    />
  );
}

export function ProjectCaseStudyPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    Promise.all([fetchProjectBySlug(slug), fetchProjects()])
      .then(([found, all]) => {
        const ordered = sortWorkProjects(all);
        setAllProjects(ordered);
        setProject(found ?? ordered.find((item) => item.slug === slug) ?? null);
      })
      .catch(() => setProject(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const idx = project ? allProjects.findIndex((item) => item.id === project.id) : -1;
  const prev = idx > 0 ? allProjects[idx - 1] : null;
  const next = idx >= 0 && idx < allProjects.length - 1 ? allProjects[idx + 1] : null;
  const body = project ? (project.long_description ?? project.description) : '';

  return (
    <article className="relative z-20 min-h-screen overflow-hidden bg-void px-5 pb-20 pt-24 sm:px-8">
      <div className="pointer-events-none absolute -right-10 top-16 h-[42vmin] w-[42vmin] opacity-55">
        <BayerWash variant="corner" resolution={100} opacity={0.8} />
      </div>
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-[36vmin] w-[36vmin] scale-[-1] opacity-40">
        <BayerWash variant="corner" resolution={90} opacity={0.75} />
      </div>

      <div className="relative mx-auto max-w-3xl">
        <Link to="/projects" className="btn-ghost inline-flex items-center gap-2">
          <ArrowLeft size={16} strokeWidth={2.25} />
          All projects
        </Link>

        {loading ? (
          <LoadingBlock label="Loading project…" />
        ) : !project ? (
          <div className="mt-14 border border-mist/30 bg-void px-6 py-12">
            <p className="font-micro text-mist/80">PROJECT</p>
            <h1 className="font-display mt-4 text-4xl text-ink">Project not found</h1>
            <p className="mt-3 text-sm text-white/60">That case study isn’t published, or the link is out of date.</p>
          </div>
        ) : (
          <>
            <header className="mx-auto mt-12 max-w-2xl text-center">
              <p className="font-micro text-mist/80">PROJECT</p>
              <div className="relative mx-auto mt-5 inline-block">
                {project.title_jp && project.title_jp !== project.title && (
                  <span className="font-jp-stamp pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-base tracking-[0.12em] text-[#5b21b6] sm:text-lg">
                    {project.title_jp}
                  </span>
                )}
                <h1 className="font-display relative text-4xl leading-[0.95] text-ink sm:text-5xl">{project.title}</h1>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <ProjectStatusBadge status={project.status} />
                {project.tier === 'main' && <span className="chip">Main project</span>}
              </div>
              <p className="mt-5 text-base text-white/70">{project.tagline ?? project.description}</p>

              {(project.status === 'offline' || project.status === 'ceased') && project.status_note && (
                <p className="mt-5 border border-mist/30 bg-void px-4 py-3 text-left text-sm text-white/65">
                  {project.status_note}
                </p>
              )}

              {project.metrics.length > 0 && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {project.metrics.map((metric) => (
                    <div key={metric.label} className="border border-mist/30 bg-void px-4 py-3 text-left">
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist">{metric.label}</p>
                      <p className="mt-1 font-mono text-sm text-ink">{metric.value}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {project.show_demo_link && project.demo && (
                  <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-solid">
                    <ExternalLink size={16} strokeWidth={2.25} />
                    {project.status === 'closed_beta' ? 'Visit site' : 'Live demo'}
                  </a>
                )}
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                    <Github size={16} strokeWidth={2.25} />
                    GitHub
                  </a>
                )}
              </div>
            </header>

            {project.hero_image_url && (
              <div className="mt-10 border border-mist/30 bg-[#090812]">
                <ProjectHero src={project.hero_image_url} alt={project.title} />
              </div>
            )}

            <div className="blog-content mt-10">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
            </div>

            {project.technologies.length > 0 && (
              <div className="mt-10 border-t border-mist/25 pt-8">
                <h2 className="font-micro text-mist/80">Stack</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <nav className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-mist/25 pt-8">
              {prev?.slug ? (
                <Link to={`/projects/${prev.slug}`} className="btn-ghost">
                  <ArrowLeft size={16} strokeWidth={2.25} />
                  {prev.title}
                </Link>
              ) : (
                <span />
              )}
              {next?.slug ? (
                <Link to={`/projects/${next.slug}`} className="btn-ghost">
                  {next.title}
                  <ArrowRight size={16} strokeWidth={2.25} />
                </Link>
              ) : null}
            </nav>
          </>
        )}
      </div>
    </article>
  );
}
