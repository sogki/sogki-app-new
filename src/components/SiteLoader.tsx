import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSiteData } from '../context/SiteDataContext';
import { easeEnter, easeExit } from '../lib/motionPresets';
import { BayerWash } from './poster/BayerWash';

const BOOT_KEY = 'sogki-boot-v1';
const MIN_MS = 1500;

type SiteLoaderProps = {
  children: ReactNode;
};

export function SiteLoader({ children }: SiteLoaderProps) {
  const { isLoading } = useSiteData();
  const reduced = useReducedMotion();
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined') return true;
    try {
      return sessionStorage.getItem(BOOT_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [progress, setProgress] = useState(0);
  const [minElapsed, setMinElapsed] = useState(reduced === true);

  useEffect(() => {
    if (!show) return;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / MIN_MS);
      // Ease toward ~92% while waiting on data; snap later.
      setProgress(t * 0.92);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setMinElapsed(true);
      }
    };

    if (reduced) {
      setMinElapsed(true);
      setProgress(1);
      return;
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [show, reduced]);

  useEffect(() => {
    if (!show) return;
    if (!minElapsed || isLoading) return;

    setProgress(1);
    const done = window.setTimeout(() => {
      setShow(false);
      try {
        sessionStorage.setItem(BOOT_KEY, '1');
      } catch {
        /* private mode */
      }
    }, reduced ? 0 : 280);

    return () => window.clearTimeout(done);
  }, [show, minElapsed, isLoading, reduced]);

  const mhz = (87.5 + progress * (108 - 87.5)).toFixed(1);

  return (
    <>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            className="fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-void"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              clipPath: reduced ? undefined : 'inset(0 0 100% 0)',
              transition: { duration: 0.55, ease: easeExit },
            }}
            aria-busy="true"
            aria-label="Loading site"
          >
            <div className="pointer-events-none absolute inset-0 opacity-70">
              <BayerWash variant="hero" resolution={120} opacity={0.85} animate={!reduced} />
              <div className="absolute inset-0 bg-gradient-to-b from-void via-transparent to-void" />
            </div>

            <motion.div
              className="relative z-10 flex w-full max-w-lg flex-col items-center px-6"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: easeEnter }}
            >
              <p className="font-micro text-mist/70">SOGKI · BOOT</p>
              <h1 className="font-display mt-4 text-6xl tracking-tight text-ink sm:text-7xl">Sogki</h1>
              <p className="font-jp mt-3 text-sm tracking-[0.2em] text-mist">信号ロック中</p>

              <div className="mt-10 w-full">
                <div className="mb-2 flex items-end justify-between gap-3">
                  <p className="font-mono text-xs tabular-nums text-white/55">{mhz} MHz</p>
                  <p className="font-micro text-white/45">
                    {progress >= 1 ? 'LOCKED' : 'TUNING'}
                  </p>
                </div>
                <div className="h-1.5 overflow-hidden border border-mist/35 bg-panel">
                  <motion.div
                    className="h-full bg-pulse"
                    initial={false}
                    animate={{ width: `${Math.round(progress * 100)}%` }}
                    transition={{ duration: 0.2, ease: 'linear' }}
                  />
                </div>
                <p className="mt-3 font-mono text-[11px] text-white/40">
                  locking carrier · sogki.dev
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
