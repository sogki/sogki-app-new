import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, Github } from 'lucide-react';
import type { Project } from '../lib/siteData';
import { projectHref } from '../lib/siteData';
import { easeEnter } from '../lib/motionPresets';
import ProjectStatusBadge from './ProjectStatusBadge';
import { PosterMedia } from './poster/PosterMedia';

const PAGE_SIZE = 6;

export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(projects.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);

  const pageProjects = useMemo(() => {
    const start = safePage * PAGE_SIZE;
    return projects.slice(start, start + PAGE_SIZE);
  }, [projects, safePage]);

  if (projects.length === 0) return null;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="font-display text-3xl text-ink sm:text-4xl">All Work</h3>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              className="border border-mist/25 bg-panel p-2.5 text-mist hover:border-mist hover:text-ink disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="font-micro text-white/45">
              {safePage + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((current) => Math.min(totalPages - 1, current + 1))}
              className="border border-mist/25 bg-panel p-2.5 text-mist hover:border-mist hover:text-ink disabled:opacity-30"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
        {pageProjects.map((project, index) => {
          const caseStudy = projectHref(project);
          return (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.42,
                delay: Math.min(index * 0.035, 0.21),
                ease: easeEnter,
              }}
              className="group flex flex-col border border-mist/20 bg-panel transition-colors hover:border-mist/45"
            >
              {(project.hero_image_url || project.screenshots[0]) && (
                <PosterMedia
                  src={project.hero_image_url ?? project.screenshots[0]}
                  alt=""
                  className="aspect-[16/10] w-full"
                />
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="font-micro text-white/65">
                      {String(safePage * PAGE_SIZE + index + 1).padStart(2, '0')}
                    </p>
                    <h4 className="font-display mt-1 text-xl text-ink">{project.title}</h4>
                  </div>
                  <ProjectStatusBadge status={project.status} />
                </div>

                <p className="mb-3 text-sm leading-relaxed text-white/70">
                  {project.tagline ?? project.description}
                </p>

                {project.status_note &&
                  (project.status === 'offline' || project.status === 'ceased') && (
                    <p className="mb-3 border border-mist/15 bg-void px-3 py-2 text-xs leading-relaxed text-white/55">
                      {project.status_note}
                    </p>
                  )}

                <div className="mb-4 flex flex-wrap gap-1.5">
                  {project.technologies.slice(0, 4).map((tech) => (
                    <span key={tech} className="chip">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  {project.show_demo_link && project.demo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-solid px-3 py-2 text-xs"
                    >
                      <ExternalLink size={12} />
                      Demo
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
                      <Github size={12} />
                      Code
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
