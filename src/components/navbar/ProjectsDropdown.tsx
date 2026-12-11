import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { isActivePortfolioProject, projectHref, sortWorkProjects } from '../../lib/siteData';
import ProjectStatusBadge from '../ProjectStatusBadge';

interface ProjectsDropdownProps {
  isOpen: boolean;
  isScrolled?: boolean;
}

export const ProjectsDropdown: React.FC<ProjectsDropdownProps> = ({ isOpen }) => {
  const { projects } = useSiteData();

  const ordered = useMemo(() => {
    const sorted = sortWorkProjects(projects);
    return [...sorted].sort((a, b) => {
      const aActive = isActivePortfolioProject(a) ? 0 : 1;
      const bActive = isActivePortfolioProject(b) ? 0 : 1;
      return aActive - bActive;
    });
  }, [projects]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] origin-top border border-mist/30 bg-panel p-2 shadow-none"
          initial={{ opacity: 0, y: -6, scaleY: 0.96 }}
          animate={{ opacity: 1, y: 0, scaleY: 1 }}
          exit={{ opacity: 0, y: -4, scaleY: 0.98 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          role="menu"
          aria-label="Projects"
        >
          <p className="font-micro px-2 pb-2 text-mist/60">Projects</p>
          <div className="dropdown-scroll grid max-h-[min(28rem,60vh)] grid-cols-1 gap-1 overflow-y-auto overflow-x-hidden pr-1">
            {ordered.length === 0 ? (
              <p className="px-2 py-3 text-sm text-white/45">Loading projects…</p>
            ) : (
              ordered.map((project, index) => {
                const caseStudy = projectHref(project);
                const inner = (
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[10px] text-white/30">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate text-sm font-medium text-ink group-hover:text-mist">
                          {project.title}
                        </span>
                        <ProjectStatusBadge status={project.status} />
                      </div>
                      <p className="line-clamp-2 text-xs leading-tight text-white/45">
                        {project.tagline ?? project.description}
                      </p>
                      <p className="mt-1 truncate font-mono text-[10px] text-mist/70">
                        {project.technologies.slice(0, 3).join(' · ')}
                      </p>
                    </div>
                    <ExternalLink size={10} className="mt-1 shrink-0 text-white/35 group-hover:text-mist" />
                  </div>
                );

                if (caseStudy) {
                  return (
                    <Link
                      key={project.id}
                      to={caseStudy}
                      role="menuitem"
                      className="group block border border-transparent px-2 py-2 hover:border-mist/25 hover:bg-[#120f1c]"
                    >
                      {inner}
                    </Link>
                  );
                }

                return (
                  <div key={project.id} className="px-2 py-2 text-white/40">
                    {inner}
                  </div>
                );
              })
            )}
          </div>
          <div className="mt-1 border-t border-mist/20 px-2 py-2">
            <Link to="/projects" className="btn-ghost w-full px-3 py-2 text-xs">
              All projects
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
