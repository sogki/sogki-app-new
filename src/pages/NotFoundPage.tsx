import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { DITHER_INK, ditherTone, writeRgb } from '../lib/dither';
import { easeEnter, easeMove } from '../lib/motionPresets';
import { BayerWash } from '../components/poster/BayerWash';
import { SignalField } from '../components/poster/SignalField';

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function DeadAirStatic({ reduced }: { reduced: boolean | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const paint = (t: number) => {
      const parent = canvas.parentElement;
      const cssW = Math.max(parent?.clientWidth || 640, 1);
      const cssH = Math.max(parent?.clientHeight || 180, 1);
      const w = 200;
      const h = Math.max(32, Math.round(200 * (cssH / cssW)));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const image = ctx.createImageData(w, h);
      const dark = DITHER_INK.void;
      const light = DITHER_INK.mist;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const noise =
            0.4 +
            0.5 *
              Math.sin(x * 0.85 + t * 22 + y * 0.35) *
              Math.sin(y * 1.2 - t * 17 + x * 0.25);
          const band = Math.abs(((y / h + t * 0.2) % 1) - 0.5) * 2;
          const tone = clamp(noise * (0.65 + band * 0.45), 0, 1);
          const rgb = ditherTone(tone, x, y, dark, light, 4);
          writeRgb(image.data, (y * w + x) * 4, rgb, Math.round(55 + tone * 170));
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    paint(0);
    if (reduced) return;

    const start = performance.now();
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 45) {
        paint((now - start) / 1000);
        last = now;
      }
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

/** Clock-style digit reel for the big 404. */
function ClockDigit({
  digit,
  delay = 0,
  reduced,
}: {
  digit: string;
  delay?: number;
  reduced: boolean | null;
}) {
  const reel = useMemo(() => {
    const strip = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '1', '2', '3', '4'];
    // Land on the real digit after a full-ish spin.
    const land = strip.lastIndexOf(digit);
    return strip.slice(0, land + 1);
  }, [digit]);

  return (
    <span className="relative inline-block h-[0.86em] overflow-hidden align-baseline">
      <span className="invisible inline-block">{digit}</span>
      <motion.span
        className="absolute left-0 right-0 top-0 flex flex-col items-center will-change-transform"
        initial={reduced ? false : { y: '0em' }}
        animate={{ y: `${-(reel.length - 1) * 0.86}em` }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: 1.35, ease: easeMove, delay }
        }
      >
        {reel.map((d, i) => (
          <span
            key={`${d}-${i}`}
            className="flex h-[0.86em] items-center justify-center leading-none"
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function WanderingNeedle({ reduced }: { reduced: boolean | null }) {
  const t = useMotionValue(0.38);
  const smooth = useSpring(t, { stiffness: 46, damping: 16, mass: 1.15 });
  const [pct, setPct] = useState(38);
  const [hz, setHz] = useState(95.3);

  useMotionValueEvent(smooth, 'change', (v) => {
    setPct(Math.round(v * 100));
    setHz(87.5 + v * (108 - 87.5));
  });

  useEffect(() => {
    if (reduced) {
      t.set(0.38);
      return;
    }
    let alive = true;
    let control: { stop: () => void } | null = null;

    const wander = () => {
      if (!alive) return;
      const next = clamp(0.06 + Math.random() * 0.88, 0.04, 0.96);
      control = animate(t, next, {
        type: 'spring',
        stiffness: 34,
        damping: 13,
        mass: 1.25,
        onComplete: () => {
          window.setTimeout(wander, 320 + Math.random() * 800);
        },
      });
    };
    wander();
    return () => {
      alive = false;
      control?.stop();
    };
  }, [reduced, t]);

  return (
    <div className="relative mx-auto mt-12 w-full max-w-xl border border-mist/30 bg-void p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="font-micro text-rose-300/90">OFF AIR</p>
        <p className="font-mono text-xs tabular-nums text-white/60">
          {hz.toFixed(1)} MHz
        </p>
      </div>
      <div className="relative h-28 overflow-hidden border border-mist/25 bg-panel sm:h-32">
        <DeadAirStatic reduced={reduced} />
        <div className="pointer-events-none absolute inset-x-3 bottom-3 top-3">
          <div className="flex h-full items-end justify-between">
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                className="w-px bg-mist/35"
                style={{ height: i % 4 === 0 ? '100%' : i % 2 === 0 ? '55%' : '28%' }}
              />
            ))}
          </div>
          <motion.div
            className="absolute bottom-0 top-0 w-0.5 bg-pulse shadow-[0_0_14px_rgba(196,181,253,0.7)]"
            style={{ left: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const path = pathname || '/unknown';

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-void pb-16 pt-28"
    >
      <div className="pointer-events-none absolute inset-0">
        <SignalField trackRef={sectionRef} resolution={128} opacity={0.5} />
        <div className="absolute -right-10 top-10 h-[48vmin] w-[48vmin] opacity-60">
          <BayerWash variant="corner" resolution={110} opacity={0.85} animate={!reduced} />
        </div>
        <div className="absolute -bottom-24 -left-16 h-[42vmin] w-[42vmin] scale-[-1] opacity-40">
          <BayerWash variant="corner" resolution={90} opacity={0.7} animate={false} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-void via-transparent to-void" />
        <div
          className="absolute inset-0 opacity-[0.12] mix-blend-soft-light"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.5) 3px)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-4xl px-5 text-center sm:px-8">
        <motion.p
          className="font-micro text-mist/80"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: easeEnter }}
        >
          404 · 無信号
        </motion.p>

        <motion.h1
          className="font-display relative mx-auto mt-5 text-[clamp(7rem,32vw,16rem)] leading-[0.78] tracking-[-0.06em] text-ink"
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: easeEnter, delay: 0.05 }}
          aria-label="404"
        >
          <span className="font-jp-stamp pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-xl tracking-[0.22em] text-[#5b21b6] sm:text-3xl">
            迷子
          </span>
          <span className="relative inline-flex">
            <ClockDigit digit="4" delay={0.05} reduced={reduced} />
            <ClockDigit digit="0" delay={0.18} reduced={reduced} />
            <ClockDigit digit="4" delay={0.31} reduced={reduced} />
          </span>
        </motion.h1>

        <motion.p
          className="mx-auto mt-6 max-w-md text-lg text-white/75 sm:text-xl"
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: easeEnter, delay: 0.35 }}
        >
          No signal on this frequency.
        </motion.p>

        <motion.p
          className="mx-auto mt-3 max-w-sm truncate font-mono text-xs text-white/40"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.45 }}
        >
          {path}
        </motion.p>

        <motion.div
          className="mt-8 flex justify-center"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: easeEnter, delay: 0.5 }}
        >
          <Link to="/" className="btn-solid">
            <ArrowLeft size={16} strokeWidth={2.25} aria-hidden />
            Back home
          </Link>
        </motion.div>

        <WanderingNeedle reduced={reduced} />
      </div>
    </section>
  );
}
