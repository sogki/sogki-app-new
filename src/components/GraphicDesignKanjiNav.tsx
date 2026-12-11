import { useNavigate } from 'react-router-dom';
import { getMotionAwareScrollBehavior } from '../utils/motion';

export const GraphicDesignKanjiNav: React.FC = () => {
  const navigate = useNavigate();

  const goHome = () => {
    navigate('/');
    window.scrollTo({ top: 0, behavior: getMotionAwareScrollBehavior() });
  };

  return (
    <div className="fixed right-2 top-1/2 z-40 hidden -translate-y-1/2 sm:right-4 sm:block">
      <button
        type="button"
        onClick={goHome}
        className="group relative flex h-11 w-11 items-center justify-center border border-mist bg-[#0c0a14] text-mist hover:text-ink"
        aria-label="Back to home page"
      >
        <span className="font-jp text-xl">家</span>
        <span className="pointer-events-none absolute right-full mr-2 hidden whitespace-nowrap border border-mist/30 bg-[#0c0a14] px-2 py-1 text-xs text-ink group-hover:block group-focus-visible:block">
          Home
        </span>
      </button>
    </div>
  );
};
