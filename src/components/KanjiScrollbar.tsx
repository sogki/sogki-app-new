import { useEffect, useState } from 'react';
import { getMotionAwareScrollBehavior } from '../utils/motion';

const sections = [
  { id: 'home', kanji: '家', label: 'Home' },
  { id: 'about', kanji: '私', label: 'About' },
  { id: 'features', kanji: '特', label: 'Features' },
  { id: 'frequency', kanji: '調', label: 'Frequency' },
  { id: 'projects', kanji: '作', label: 'Projects' },
  { id: 'contact', kanji: '話', label: 'Contact' },
];

export const KanjiScrollbar: React.FC = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [isClickNavigating, setIsClickNavigating] = useState(false);
  const [visibleSections, setVisibleSections] = useState(sections);

  useEffect(() => {
    const syncVisible = () => {
      setVisibleSections(sections.filter((section) => document.getElementById(section.id)));
    };
    syncVisible();
    const frame = window.requestAnimationFrame(syncVisible);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (isClickNavigating) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { root: null, rootMargin: '-40% 0px -40% 0px', threshold: 0 }
    );

    visibleSections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [isClickNavigating, visibleSections]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (!element) return;
    setIsClickNavigating(true);
    setActiveSection(sectionId);
    element.scrollIntoView({ behavior: getMotionAwareScrollBehavior(), block: 'start' });
    window.setTimeout(() => setIsClickNavigating(false), 400);
  };

  return (
    <div className="fixed right-2 top-1/2 z-40 hidden -translate-y-1/2 space-y-1 sm:right-4 lg:block">
      {visibleSections.map((section) => {
        const active = activeSection === section.id;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToSection(section.id)}
            className={`group relative flex h-10 w-10 items-center justify-center border bg-panel transition-colors ${
              active
                ? 'border-mist text-mist'
                : 'border-mist/20 text-white/45 hover:border-mist/55 hover:text-ink'
            }`}
            aria-label={section.label}
            aria-current={active ? 'true' : undefined}
          >
            <span className="font-jp text-lg">{section.kanji}</span>
            <span className="pointer-events-none absolute right-full mr-2 hidden whitespace-nowrap border border-mist/30 bg-panel px-2 py-1 font-micro text-ink group-hover:block group-focus-visible:block">
              {section.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
