import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { DesktopNav } from './navbar/DesktopNav';
import { MobileNav } from './navbar/MobileNav';
import { navItems as allNavItems } from './navbar/NavbarData';
import { useSiteData } from '../context/SiteDataContext';
import { getBool } from '../lib/siteContent';
import { getMotionAwareScrollBehavior } from '../utils/motion';
import { SogkiMark } from './SogkiMark';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { siteContent } = useSiteData();
  const navItems = getBool(siteContent, 'feature.show_collection', true)
    ? [...allNavItems]
    : allNavItems.filter((item) => item.href !== '/collection');

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.dropdown-container') && !target.closest('.mobile-menu')) {
        setActiveDropdown(null);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveDropdown(null);
        setIsMobileMenuOpen(false);
        setIsProjectsOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const navigateToPath = (path: string) => {
    if (window.location.pathname !== path) navigate(path);
    window.scrollTo({ top: 0, behavior: getMotionAwareScrollBehavior() });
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
      navigateToPath('/');
      requestAnimationFrame(() => scrollToSection(href));
    } else {
      scrollToSection(href);
    }
    setActiveDropdown(null);
    setIsMobileMenuOpen(false);
    setIsProjectsOpen(false);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-panel focus:px-3 focus:py-2 focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>

      {/* Overlay chrome — no separate strip over the hero wash. */}
      <div
        className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 px-3 py-3 sm:px-4 md:justify-center ${
          isScrolled ? 'bg-void/90' : 'bg-transparent'
        }`}
      >
        <button
          type="button"
          onClick={() => handleNavClick('#home')}
          className="inline-flex items-center gap-2 font-display text-sm tracking-tight text-ink md:hidden"
        >
          <SogkiMark size={22} />
          Sogki.dev
        </button>

        <button
          type="button"
          className="mobile-menu border border-mist/40 bg-panel p-2 text-mist md:hidden"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <DesktopNav
          isScrolled={isScrolled}
          activeDropdown={activeDropdown}
          setActiveDropdown={setActiveDropdown}
          handleNavClick={handleNavClick}
          navItems={navItems}
        />

        <MobileNav
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          handleNavClick={handleNavClick}
          isProjectsOpen={isProjectsOpen}
          setIsProjectsOpen={setIsProjectsOpen}
          navItems={navItems}
        />
      </div>
    </>
  );
};
