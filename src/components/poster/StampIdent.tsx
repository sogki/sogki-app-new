import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SogkiMark } from '../SogkiMark';
import { easeEnter, easeExit } from '../../lib/motionPresets';
import { BayerWash } from './BayerWash';
const STORAGE_KEY = 'sogki-ident-seen';

type StampIdentProps = {
  /** Only show on the public home experience. */
  enabled?: boolean;
};

/**
 * First-visit station ident — one hero beat, then gone for the session.
 */
export function StampIdent({ enabled = true }: StampIdentProps) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'show' | 'done'>('idle');

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      setPhase('done');
      return;
    }

    try {
      if (sessionStorage.getItem(STORAGE_KEY) === '1') {
        setPhase('done');
        return;
      }
    } catch {
      // Private mode / blocked storage — still show once this mount.
    }

    setPhase('show');

    const holdMs = reduced ? 320 : 1800;
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        /* ignore */
      }
      setPhase('done');
    }, holdMs);

    return () => window.clearTimeout(timer);
  }, [enabled, reduced]);

  return (
    <AnimatePresence>
      {phase === 'show' ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-void"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduced ? 0.12 : 0.35, ease: easeExit } }}
          aria-hidden
        >
          {!reduced ? (
            <div className="pointer-events-none absolute inset-0 opacity-70">
              <BayerWash variant="hero" resolution={120} opacity={1} />
              <div className="absolute inset-0 bg-gradient-to-t from-void via-void/40 to-void/80" />
            </div>
          ) : null}

          <motion.div
            className="relative z-10 flex flex-col items-center gap-5 px-6 text-center"
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 0.55, ease: easeEnter, delay: 0.15 }
            }
          >
            <SogkiMark size={56} title="Sogki" />
            <p className="font-jp-stamp text-sm tracking-[0.2em] text-mist sm:text-base">制作</p>
            <p className="font-micro text-white/45">SOGKI</p>
          </motion.div>

          {!reduced ? (
            <motion.div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-void to-transparent"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, ease: easeEnter, delay: 0.9 }}
            />
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
