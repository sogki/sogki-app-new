import { Briefcase, ChevronDown, Share2 } from 'lucide-react';
import { SogkiMark } from '../SogkiMark';
import { navItems as defaultNavItems, type NavItem } from './NavbarData';
import { ProjectsDropdown } from './ProjectsDropdown';
import { SocialDropdown } from './SocialDropdown';

interface DesktopNavProps {
  isScrolled: boolean;
  activeDropdown: string | null;
  setActiveDropdown: (value: string | null) => void;
  handleNavClick: (href: string) => void;
  navItems?: NavItem[];
}

export const DesktopNav: React.FC<DesktopNavProps> = ({
  activeDropdown,
  setActiveDropdown,
  handleNavClick,
  navItems: navItemsProp,
}) => {
  const navItems = navItemsProp ?? [...defaultNavItems];

  return (
    <nav
      className="hidden border border-mist/35 bg-panel/95 md:block"
      aria-label="Primary"
    >
      <div className="flex items-center gap-0.5 px-2 py-1.5">
        <button
          type="button"
          onClick={() => handleNavClick('#home')}
          className="inline-flex items-center gap-2 px-2.5 py-1.5 font-display text-[13px] tracking-tight text-ink"
        >
          <SogkiMark size={22} />
          Sogki.dev
        </button>

        <div className="mx-1 h-5 w-px bg-mist/30" aria-hidden />

        <div className="flex items-center">
          {navItems.map((item) => (
            <div key={item.label} className="group relative">
              <button
                type="button"
                onClick={() => handleNavClick(item.href)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] text-white/80 hover:bg-[#161222] hover:text-ink"
                aria-label={item.label}
              >
                <span className="text-mist">{item.icon}</span>
                <span className="hidden xl:inline">{item.label}</span>
              </button>
              <div className="nav-tip min-w-[10rem]">
                <div className="whitespace-nowrap text-sm text-ink">{item.label}</div>
                <div className="font-jp text-xs text-mist">{item.labelJp}</div>
                <div className="mt-1 whitespace-nowrap font-mono text-[10px] text-white/55">
                  {item.description}
                </div>
              </div>
            </div>
          ))}

          <div className="dropdown-container relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'projects' ? null : 'projects')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] ${
                activeDropdown === 'projects'
                  ? 'bg-[#161222] text-ink'
                  : 'text-white/80 hover:bg-[#161222] hover:text-ink'
              }`}
              aria-label="Projects"
              aria-expanded={activeDropdown === 'projects'}
              aria-haspopup="menu"
            >
              <Briefcase size={14} />
              <span className="hidden lg:inline">Projects</span>
              <ChevronDown
                size={12}
                className={`transition-transform ${activeDropdown === 'projects' ? 'rotate-180' : ''}`}
              />
            </button>
            <ProjectsDropdown isOpen={activeDropdown === 'projects'} />
          </div>

          <div className="dropdown-container relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'social' ? null : 'social')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] ${
                activeDropdown === 'social'
                  ? 'bg-[#161222] text-ink'
                  : 'text-white/80 hover:bg-[#161222] hover:text-ink'
              }`}
              aria-label="Social Links"
              aria-expanded={activeDropdown === 'social'}
              aria-haspopup="menu"
            >
              <Share2 size={14} />
              <span className="hidden lg:inline">Social</span>
              <ChevronDown
                size={12}
                className={`transition-transform ${activeDropdown === 'social' ? 'rotate-180' : ''}`}
              />
            </button>
            <SocialDropdown isOpen={activeDropdown === 'social'} />
          </div>
        </div>
      </div>
    </nav>
  );
};
