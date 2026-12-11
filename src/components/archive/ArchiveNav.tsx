import React, { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
import { getBool } from '../../lib/siteContent';
import { projectHref } from '../../lib/siteData';
import { getMotionAwareScrollBehavior } from '../../utils/motion';
import { navItems as allNavItems } from '../navbar/NavbarData';

const SECTION_LABELS: Record<string, string> = {
  '/': 'Home',
  '/about': 'Journey',
  '/projects': 'Projects',
  '/blog': 'Blog',
  '/graphic-design': 'Design',
  '/collection': 'Collection',
};

function routeLabel(pathname: string): string {
  if (pathname.startsWith('/projects/')) return 'Case study';
  if (pathname.startsWith('/blog/')) return 'Post';
  return SECTION_LABELS[pathname] ?? 'Archive';
}

export const ArchiveNav: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { siteContent, projects, socialLinks } = useSiteData();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const navItems = getBool(siteContent, 'feature.show_collection', true)
    ? [...allNavItems]
    : allNavItems.filter((item) => item.href !== '/collection');

  const listedProjects = projects
    .filter((p) => p.slug || p.demo)
    .slice(0, 8);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        openButtonRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);

    const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
      'a, button:not([disabled])'
    );
    focusables?.[0]?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const navigateToPath = (path: string) => {
    if (window.location.pathname !== path) navigate(path);
    window.scrollTo({ top: 0, behavior: getMotionAwareScrollBehavior() });
    setOpen(false);
  };

  const scrollToSection = (href: string) => {
    document.querySelector(href)?.scrollIntoView({
      behavior: getMotionAwareScrollBehavior(),
      block: 'start',
    });
  };

  const handleNavClick = (href: string) => {
    if (href.startsWith('/')) {
      navigateToPath(href);
    } else if (window.location.pathname !== '/') {
      navigate('/');
      requestAnimationFrame(() => scrollToSection(href));
      setOpen(false);
    } else {
      scrollToSection(href);
      setOpen(false);
    }
  };

  const current = routeLabel(pathname);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-field focus:px-3 focus:py-2 focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-[#07070b]/92">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => handleNavClick('#home')}
            className="font-display text-lg tracking-tight text-paper"
          >
            Sogki
          </button>

          <p className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-white/40 sm:block">
            {current}
          </p>

          <button
            ref={openButtonRef}
            type="button"
            onClick={() => setOpen(true)}
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/70 transition hover:text-paper"
            aria-expanded={open}
            aria-controls="archive-contents"
          >
            Contents
          </button>
        </div>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-[70] bg-[#07070b]"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          id="archive-contents"
          ref={panelRef}
        >
          <div className="mx-auto flex h-full max-w-[1400px] flex-col px-5 pb-10 pt-6 sm:px-8">
            <div className="flex items-center justify-between">
              <h2 id={titleId} className="font-display text-2xl text-paper">
                Contents
              </h2>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openButtonRef.current?.focus();
                }}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/55 hover:text-paper"
              >
                Close
              </button>
            </div>

            <nav className="mt-10 flex-1 overflow-y-auto" aria-label="Site contents">
              <ul className="space-y-1">
                {navItems.map((item) => {
                  const showJp = hovered === item.label;
                  return (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => handleNavClick(item.href)}
                        onMouseEnter={() => setHovered(item.label)}
                        onMouseLeave={() => setHovered(null)}
                        onFocus={() => setHovered(item.label)}
                        onBlur={() => setHovered(null)}
                        className="group flex w-full items-baseline justify-between border-b border-white/[0.08] py-4 text-left"
                      >
                        <span
                          className={`text-3xl tracking-tight transition sm:text-4xl ${
                            showJp ? 'font-jp text-paper' : 'font-display text-paper'
                          }`}
                        >
                          {showJp ? item.labelJp : item.label}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">
                          {item.href.startsWith('#') ? 'section' : 'page'}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-12 grid gap-10 md:grid-cols-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
                    Projects
                  </p>
                  <ul className="mt-4 space-y-2">
                    {listedProjects.map((project) => {
                      const href = projectHref(project);
                      if (href) {
                        return (
                          <li key={project.id}>
                            <Link
                              to={href}
                              onClick={() => setOpen(false)}
                              className="text-lg text-white/70 underline-offset-4 hover:text-paper hover:underline"
                            >
                              {project.title}
                            </Link>
                          </li>
                        );
                      }
                      if (project.demo) {
                        return (
                          <li key={project.id}>
                            <a
                              href={project.demo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-lg text-white/70 underline-offset-4 hover:text-paper hover:underline"
                            >
                              {project.title}
                            </a>
                          </li>
                        );
                      }
                      return null;
                    })}
                    <li>
                      <Link
                        to="/projects"
                        onClick={() => setOpen(false)}
                        className="archive-link text-base"
                      >
                        All projects
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
                    Social
                  </p>
                  <ul className="mt-4 space-y-2">
                    {socialLinks.map((social) => (
                      <li key={social.platform}>
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-lg capitalize text-white/70 underline-offset-4 hover:text-paper hover:underline"
                        >
                          {social.platform}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};
