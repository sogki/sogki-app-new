import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, ChevronDown, ExternalLink, X } from 'lucide-react';
import { navItems as defaultNavItems, type NavItem } from './NavbarData';
import { useSiteData } from '../../context/SiteDataContext';
import { projectHref } from '../../lib/siteData';
import ProjectStatusBadge from '../ProjectStatusBadge';
import { socialIcon } from '../socialIcons';
import { SogkiMark } from '../SogkiMark';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  handleNavClick: (href: string) => void;
  isProjectsOpen: boolean;
  setIsProjectsOpen: (value: boolean) => void;
  navItems?: NavItem[];
}

export const MobileNav: React.FC<MobileNavProps> = ({
  isOpen,
  onClose,
  handleNavClick,
  isProjectsOpen,
  setIsProjectsOpen,
  navItems: navItemsProp,
}) => {
  const navItems = navItemsProp ?? [...defaultNavItems];
  const { projects, socialLinks } = useSiteData();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="mobile-menu fixed inset-0 z-[60] bg-void md:hidden"
          initial={{ opacity: 0, x: '-8%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: '-6%' }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div className="flex h-full flex-col p-4 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-display text-base text-ink">
                <SogkiMark size={22} />
                Sogki.dev
              </span>
              <button
                type="button"
                onClick={onClose}
                className="border border-mist/30 bg-[#0c0a14] p-2 text-mist"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-col gap-2 overflow-y-auto">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className="flex items-center gap-3 border border-mist/20 bg-[#0c0a14] p-3 text-left hover:border-mist/50"
                  aria-label={item.label}
                >
                  <span className="text-mist">{item.icon}</span>
                  <span>
                    <span className="block text-sm font-medium text-ink">{item.label}</span>
                    <span className="block font-jp text-xs text-mist">{item.labelJp}</span>
                  </span>
                </button>
              ))}

              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => setIsProjectsOpen(!isProjectsOpen)}
                  className="flex w-full items-center gap-3 border border-mist/20 bg-[#0c0a14] p-3 text-left text-ink"
                  aria-expanded={isProjectsOpen}
                >
                  <Briefcase size={18} />
                  <span className="text-sm font-medium">Projects</span>
                  <ChevronDown size={14} className={`ml-auto ${isProjectsOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isProjectsOpen && (
                    <motion.div
                      className="mt-2 space-y-2"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                    >
                      {projects.map((project) => {
                        const caseStudy = projectHref(project);
                        const inner = (
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="mb-1 flex flex-wrap items-center gap-1">
                                <span className="text-sm font-medium text-ink">{project.title}</span>
                                <ProjectStatusBadge status={project.status} />
                              </div>
                              <p className="line-clamp-2 text-xs text-white/45">
                                {project.tagline ?? project.description}
                              </p>
                            </div>
                            <ExternalLink size={12} className="mt-0.5 shrink-0 text-white/35" />
                          </div>
                        );
                        return (
                          <div key={project.id} className="pl-2">
                            {caseStudy ? (
                              <Link
                                to={caseStudy}
                                onClick={onClose}
                                className="block border border-mist/15 bg-[#0c0a14] p-2 hover:border-mist/40"
                              >
                                {inner}
                              </Link>
                            ) : (
                              <div className="border border-mist/10 p-2 opacity-60">{inner}</div>
                            )}
                          </div>
                        );
                      })}
                      <Link
                        to="/projects"
                        onClick={onClose}
                        className="btn-ghost ml-2 px-3 py-2 text-xs"
                      >
                        All projects
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-4 border-t border-mist/20 pt-4">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mist/60">
                  Social
                </p>
                {socialLinks.map((social) => (
                  <a
                    key={social.id || social.platform}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mb-2 flex items-center gap-3 border border-mist/15 bg-[#0c0a14] p-3 text-sm capitalize text-ink"
                  >
                    {socialIcon(social.platform, 16)}
                    <span>{social.platform}</span>
                    {social.handle && (
                      <span className="ml-auto font-mono text-[11px] text-mist/70">{social.handle}</span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
