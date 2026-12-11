import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink, Github } from 'lucide-react';
import type { Project } from '../lib/siteData';
import { projectHref } from '../lib/siteData';
import { smoothEase } from '../lib/motionPresets';
import ProjectStatusBadge from './ProjectStatusBadge';
import { PosterMedia } from './poster/PosterMedia';

export default function MainProjectSpotlight({ project }: { project: Project }) {
  const caseStudy = projectHref(project);

  return (
    <div className="mb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 px-5 sm:px-8 lg:px-0">
        <div>
          <p className="font-micro text-mist/60">Main Project</p>
        </div>
        <ProjectStatusBadge status={project.status} />
      </div>

      <motion.article
        className="group grid items-stretch lg:grid-cols-[1.15fr_0.85fr]"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65, ease: smoothEase }}
      >
        <div className="relative overflow-hidden border-y border-mist/20 bg-void lg:border-r">
          <PosterMedia
            src={project.hero_image_url}
            alt={`${project.title} preview`}
            className="aspect-[16/10] w-full"
          />
        </div>

        <div className="flex flex-col justify-center border-b border-mist/20 bg-panel px-5 py-8 sm:px-8 lg:border-y lg:border-l-0 lg:px-10">
          <h3 className="font-display text-4xl text-ink sm:text-5xl">{project.title}</h3>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/65 sm:text-base">
            {project.tagline ?? project.description}
          </p>

          {project.metrics.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {project.metrics.map((metric) => (
                <div key={metric.label} className="border border-mist/20 bg-void px-3 py-2">
                  <p className="font-micro text-mist/55">{metric.label}</p>
                  <p className="mt-1 font-mono text-sm text-ink">{metric.value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-2">
            {project.show_demo_link && project.demo && (
              <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-solid">
                <ExternalLink size={16} />
                Visit site
              </a>
            )}
            {caseStudy && (
              <Link to={caseStudy} className="btn-ghost">
                Read case study
              </Link>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <Github size={16} />
                GitHub
              </a>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
}
