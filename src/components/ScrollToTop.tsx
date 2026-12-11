import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { getMotionAwareScrollBehavior } from '../utils/motion';

export const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 300 || document.documentElement.scrollTop > 300);
    };
    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: getMotionAwareScrollBehavior() });
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="group fixed bottom-8 right-4 z-[60] border border-mist/40 bg-panel p-3 text-mist hover:border-mist hover:text-ink sm:right-8"
      aria-label="Scroll to top"
    >
      <ArrowUp size={18} />
      <span className="pointer-events-none absolute bottom-full right-0 mb-2 hidden whitespace-nowrap border border-mist/30 bg-panel px-2 py-1 font-micro text-ink group-hover:block group-focus-visible:block">
        Top
        <span className="mt-0.5 block font-jp text-[10px] normal-case tracking-normal text-mist">
          トップへ戻る
        </span>
      </span>
    </button>
  );
};
