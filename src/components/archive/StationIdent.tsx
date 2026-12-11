import React, { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSiteData } from '../../context/SiteDataContext';
import { getString } from '../../lib/siteContent';

const STORAGE_KEY = 'sogki-station-ident';

export const StationIdent: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const { siteContent } = useSiteData();
  const [visible, setVisible] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === '1') return;
    } catch {
      /* ignore */
    }
    setVisible(true);
  }, [reduceMotion]);

  useEffect(() => {
    if (!visible) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === 'Escape' || event.key === ' ') {
        event.preventDefault();
        dismiss();
      }
    };

    window.addEventListener('keydown', onKey);
    const timer = window.setTimeout(dismiss, 800);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
    };
  }, [visible, dismiss]);

  if (!visible) return null;

  const title = getString(siteContent, 'hero.title', 'Sogki');
  const roleJp = getString(
    siteContent,
    'hero.subtitle_jp',
    'ソフトウェアエンジニア・デザイナー'
  );

  return (
    <button
      type="button"
      className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#07070b] text-left"
      onClick={dismiss}
      aria-label="Skip intro"
    >
      <p className="font-display text-5xl tracking-tight text-paper sm:text-6xl">{title}</p>
      <p className="mt-4 font-jp text-lg text-white/55 sm:text-xl">{roleJp}</p>
      <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.22em] text-white/30">
        Click · Enter · Esc
      </p>
    </button>
  );
};
