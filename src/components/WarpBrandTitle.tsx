import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type WarpBrandTitleProps = {
  text: string;
  className?: string;
};

const BASE_FONT = "'Archivo Black', sans-serif";

const FONTS = [
  "'DotGothic16', sans-serif",
  "'Megrim', system-ui",
  "'Tourney', sans-serif",
  "'Silkscreen', sans-serif",
  "'Stick', sans-serif",
  "'Big Shoulders Stencil Display', sans-serif",
  "'Zen Tokyo Zoo', system-ui",
  "'Rubik Glitch', system-ui",
] as const;

function hash01(seed: number, salt: number) {
  const n = Math.sin(seed * 127.1 + salt * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function pickFont(seed = Math.random() * 10_000, salt = 1) {
  return FONTS[Math.floor(hash01(seed, salt) * FONTS.length) % FONTS.length]!;
}

function randBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j]!, next[i]!];
  }
  return next;
}

type Distort = {
  scaleX: number;
  scaleY: number;
  skewX: number;
  rotate: number;
  x: number;
  y: number;
};

const REST: Distort = { scaleX: 1, scaleY: 1, skewX: 0, rotate: 0, x: 0, y: 0 };

function falloff(d: number) {
  if (d <= 0.15) return 1;
  if (d < 1) return 1 - d * 0.38;
  if (d < 2) return 0.55 - (d - 1) * 0.3;
  if (d < 2.75) return 0.22;
  return 0;
}

function pointerDistort(amount: number, seed: number, index: number): Distort {
  if (amount <= 0) return REST;
  const a = hash01(seed, index + 1);
  const b = hash01(seed, index + 5);
  const c = hash01(seed, index + 9);
  const sign = a > 0.5 ? 1 : -1;
  const up = b > 0.4;
  return {
    scaleX: up ? 1 - (0.14 + a * 0.22) * amount : 1 + (0.16 + a * 0.32) * amount,
    scaleY: up ? 1 + (0.3 + b * 0.55) * amount : 1 - (0.22 + b * 0.24) * amount,
    skewX: sign * (14 + c * 20) * amount,
    rotate: sign * (7 + a * 14) * amount,
    x: sign * (5 + b * 8) * amount,
    y: (up ? -14 - a * 12 : 6 + a * 7) * amount,
  };
}

type FlipDir = 'down' | 'up';

type LetterSpin = {
  key: number;
  font: string;
  fromFont: string;
  duration: number;
  dir: FlipDir;
};

const FLAP_BG = 'var(--pulse)';

const glyphStyle = (font: string): CSSProperties => ({
  fontFamily: font,
  letterSpacing: '-0.05em',
  lineHeight: 1,
});

function Glyph({ char, font }: { char: string; font: string }) {
  return (
    <span
      className="absolute inset-0 flex items-center justify-center whitespace-nowrap"
      style={glyphStyle(font)}
    >
      {char}
    </span>
  );
}

function LetterHalf({
  char,
  font,
  half,
}: {
  char: string;
  font: string;
  half: 'top' | 'bottom';
}) {
  return (
    <span
      className="absolute inset-0"
      style={{
        clipPath: half === 'top' ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)',
        WebkitClipPath: half === 'top' ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)',
      }}
    >
      <Glyph char={char} font={font} />
    </span>
  );
}

function FlapFace({
  char,
  font,
  half,
}: {
  char: string;
  font: string;
  half: 'top' | 'bottom';
}) {
  return (
    <span className="absolute inset-0 overflow-hidden" style={{ background: FLAP_BG }}>
      <span
        className={`absolute inset-x-0 h-[200%] ${half === 'top' ? 'top-0' : 'bottom-0'}`}
      >
        <Glyph char={char} font={font} />
      </span>
    </span>
  );
}

function FlipLetter({
  char,
  spin,
  distort,
  interacting,
}: {
  char: string;
  spin: LetterSpin;
  distort: Distort;
  interacting: boolean;
}) {
  const isSpace = char === ' ';
  const [topFont, setTopFont] = useState(spin.font);
  const [bottomFont, setBottomFont] = useState(spin.font);
  const [flipping, setFlipping] = useState(false);
  const [flapOld, setFlapOld] = useState(spin.font);
  const [flapNew, setFlapNew] = useState(spin.font);
  const [flipDur, setFlipDur] = useState(spin.duration);
  const [dir, setDir] = useState<FlipDir>(spin.dir);
  const lastKey = useRef(spin.key);

  useLayoutEffect(() => {
    if (spin.key === lastKey.current) {
      setTopFont(spin.font);
      setBottomFont(spin.font);
      return;
    }
    lastKey.current = spin.key;

    // Instant snap only when duration is tiny (reset / reduced-motion paths)
    if (spin.fromFont === spin.font || spin.duration < 0.05) {
      setTopFont(spin.font);
      setBottomFont(spin.font);
      setFlipping(false);
      return;
    }

    setFlapOld(spin.fromFont);
    setFlapNew(spin.font);
    setDir(spin.dir);
    setFlipDur(spin.duration);

    if (spin.dir === 'down') {
      // New top shows behind; old bottom holds until flap lands
      setTopFont(spin.font);
      setBottomFont(spin.fromFont);
    } else {
      // New bottom shows behind; old top holds until flap lands
      setTopFont(spin.fromFont);
      setBottomFont(spin.font);
    }
    setFlipping(true);
  }, [spin.key, spin.font, spin.fromFont, spin.duration, spin.dir]);

  const finishFlip = () => {
    setTopFont(flapNew);
    setBottomFont(flapNew);
    setFlipping(false);
  };

  if (isSpace) {
    return <span className="inline-block w-[0.28em]" />;
  }

  const halfDur = flipDur * 0.5;

  return (
    <motion.span
      className="relative inline-grid place-items-center origin-center [perspective:1000px]"
      animate={interacting ? distort : REST}
      transition={{ type: 'spring', stiffness: 280, damping: 16, mass: 0.6 }}
    >
      {/* Tall sizer — room for flashy fonts without chopping caps/descenders */}
      <span
        className="invisible col-start-1 row-start-1 inline-block whitespace-nowrap py-[0.18em] leading-none"
        style={glyphStyle(BASE_FONT)}
        aria-hidden
      >
        {char}
      </span>

      <span className="absolute inset-0 col-start-1 row-start-1 [transform-style:preserve-3d]">
        <LetterHalf char={char} font={topFont} half="top" />
        <LetterHalf char={char} font={bottomFont} half="bottom" />

        {flipping && dir === 'down' ? (
          <>
            <motion.span
              key={`fall-down-${spin.key}`}
              className="absolute inset-x-0 top-0 z-30 h-1/2 [transform-style:preserve-3d]"
              style={{ transformOrigin: '50% 100%' }}
              initial={{ rotateX: 0 }}
              animate={{ rotateX: -90 }}
              transition={{ duration: halfDur, ease: [0.4, 0, 1, 1] }}
            >
              <FlapFace char={char} font={flapOld} half="top" />
            </motion.span>
            <motion.span
              key={`rise-down-${spin.key}`}
              className="absolute inset-x-0 bottom-0 z-20 h-1/2 [transform-style:preserve-3d]"
              style={{ transformOrigin: '50% 0%' }}
              initial={{ rotateX: 90 }}
              animate={{ rotateX: 0 }}
              transition={{ duration: halfDur, ease: [0, 0, 0.2, 1], delay: halfDur }}
              onAnimationComplete={finishFlip}
            >
              <FlapFace char={char} font={flapNew} half="bottom" />
            </motion.span>
          </>
        ) : null}

        {flipping && dir === 'up' ? (
          <>
            <motion.span
              key={`fall-up-${spin.key}`}
              className="absolute inset-x-0 bottom-0 z-30 h-1/2 [transform-style:preserve-3d]"
              style={{ transformOrigin: '50% 0%' }}
              initial={{ rotateX: 0 }}
              animate={{ rotateX: 90 }}
              transition={{ duration: halfDur, ease: [0.4, 0, 1, 1] }}
            >
              <FlapFace char={char} font={flapOld} half="bottom" />
            </motion.span>
            <motion.span
              key={`rise-up-${spin.key}`}
              className="absolute inset-x-0 top-0 z-20 h-1/2 [transform-style:preserve-3d]"
              style={{ transformOrigin: '50% 100%' }}
              initial={{ rotateX: -90 }}
              animate={{ rotateX: 0 }}
              transition={{ duration: halfDur, ease: [0, 0, 0.2, 1], delay: halfDur }}
              onAnimationComplete={finishFlip}
            >
              <FlapFace char={char} font={flapNew} half="top" />
            </motion.span>
          </>
        ) : null}
      </span>
    </motion.span>
  );
}

function pickBatchSize(letterCount: number) {
  const roll = Math.random();
  if (letterCount <= 1) return 1;
  if (roll < 0.5) return 1;
  if (roll < 0.8) return Math.min(2, letterCount);
  if (roll < 0.92) return Math.min(3, letterCount);
  return letterCount;
}

function pickDir(): FlipDir {
  return Math.random() > 0.5 ? 'down' : 'up';
}

const IDLE_SPIN: Omit<LetterSpin, 'key'> = {
  font: BASE_FONT,
  fromFont: BASE_FONT,
  duration: 0.01,
  dir: 'down',
};

export function WarpBrandTitle({ text, className = '' }: WarpBrandTitleProps) {
  const reduced = useReducedMotion();
  const chars = useMemo(() => Array.from(text), [text]);
  const rootRef = useRef<HTMLSpanElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [interacting, setInteracting] = useState(false);
  const [burst, setBurst] = useState<{ at: number; seed: number } | null>(null);
  const [spins, setSpins] = useState<LetterSpin[]>(() =>
    Array.from(text).map(() => ({ key: 0, ...IDLE_SPIN }))
  );

  const lastIndexRef = useRef<number | null>(null);
  const syncRef = useRef<(x: number, y: number) => void>(() => {});
  const fontsRef = useRef<string[]>(Array.from(text).map(() => BASE_FONT));

  const setAllBase = () => {
    fontsRef.current = chars.map(() => BASE_FONT);
    setSpins(chars.map(() => ({ key: 0, ...IDLE_SPIN })));
  };

  const spinLetters = (
    indices: number[],
    fonts: string[],
    duration: number,
    dirs: FlipDir[]
  ) => {
    setSpins((prev) =>
      prev.map((item, i) => {
        const at = indices.indexOf(i);
        if (at < 0) return item;
        const fromFont = fontsRef.current[i] ?? BASE_FONT;
        fontsRef.current[i] = fonts[at]!;
        return {
          key: item.key + 1,
          font: fonts[at]!,
          fromFont,
          duration,
          dir: dirs[at] ?? 'down',
        };
      })
    );
  };

  useEffect(() => {
    if (reduced || chars.length === 0 || interacting) return;

    let cancelled = false;
    const timers = new Set<number>();

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          resolve();
        }, ms);
        timers.add(id);
      });

    const loop = async () => {
      setAllBase();
      await sleep(randBetween(400, 900));
      if (cancelled) return;

      while (!cancelled) {
        const size = pickBatchSize(chars.length);
        const indices = shuffle(chars.map((_, i) => i)).slice(0, size);
        const fonts = indices.map((i) => {
          let face = pickFont();
          let guard = 0;
          while (face === fontsRef.current[i] && guard < 6) {
            face = pickFont(Math.random() * 10_000, guard + 2);
            guard += 1;
          }
          return face;
        });
        const dirs = indices.map(() => pickDir());

        const spinSec = randBetween(0.18, 0.28);
        const staggerMs = size === 1 ? 0 : randBetween(20, 70);

        for (let n = 0; n < indices.length; n += 1) {
          if (cancelled) return;
          spinLetters([indices[n]!], [fonts[n]!], spinSec, [dirs[n]!]);
          if (staggerMs > 0 && n < indices.length - 1) {
            await sleep(staggerMs);
          }
        }

        await sleep(spinSec * 1000 + randBetween(700, 2200));
        if (cancelled) return;

        if (Math.random() > 0.35) {
          const live = chars
            .map((_, i) => i)
            .filter((i) => fontsRef.current[i] !== BASE_FONT);
          if (live.length > 0) {
            const homeCount =
              Math.random() > 0.55
                ? live.length
                : Math.max(1, Math.floor(Math.random() * live.length));
            const home = shuffle(live).slice(0, homeCount);
            const homeSec = randBetween(0.18, 0.26);
            spinLetters(
              home,
              home.map(() => BASE_FONT),
              homeSec,
              home.map(() => pickDir())
            );
            await sleep(homeSec * 1000);
            if (cancelled) return;
          }
        }

        await sleep(randBetween(180, 900));
      }
    };

    void loop();
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [chars, reduced, interacting]);

  syncRef.current = (clientX: number, clientY: number) => {
    const root = rootRef.current;
    if (!root) return;

    const box = root.getBoundingClientRect();
    const padX = 28;
    const padY = 36;
    const inside =
      clientX >= box.left - padX &&
      clientX <= box.right + padX &&
      clientY >= box.top - padY &&
      clientY <= box.bottom + padY;

    if (!inside) {
      if (interacting) {
        lastIndexRef.current = null;
        setBurst(null);
        setInteracting(false);
        setAllBase();
      }
      return;
    }

    let best = 0;
    let bestDist = Infinity;
    letterRefs.current.forEach((el, i) => {
      if (!el) return;
      const b = el.getBoundingClientRect();
      const cx = b.left + b.width / 2;
      const d = Math.abs(clientX - cx);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });

    const el = letterRefs.current[best];
    const b = el?.getBoundingClientRect();
    const width = Math.max(b?.width ?? 24, 12);
    const cx = b ? b.left + b.width / 2 : clientX;
    const frac = best + Math.max(-0.49, Math.min(0.49, (clientX - cx) / width));
    const nearest = Math.round(frac);
    const justEntered = !interacting;
    const indexChanged = lastIndexRef.current !== nearest;

    lastIndexRef.current = nearest;

    if (justEntered) {
      setInteracting(true);
    }

    if (justEntered || indexChanged) {
      const seed = Math.random() * 10_000;
      setSpins((prev) =>
        chars.map((_, i) => {
          const dist = Math.abs(i - nearest);
          const nextFont = dist > 2 ? BASE_FONT : pickFont(seed, i + nearest * 7);
          const fromFont = fontsRef.current[i] ?? BASE_FONT;
          // Skip no-op flips so rapid pointer moves don't thrash identical faces
          if (nextFont === fromFont) {
            return prev[i] ?? { key: 0, ...IDLE_SPIN };
          }
          fontsRef.current[i] = nextFont;
          return {
            key: (prev[i]?.key ?? 0) + 1,
            font: nextFont,
            fromFont,
            duration: randBetween(0.16, 0.24),
            dir: pickDir(),
          };
        })
      );
      setBurst({ at: frac, seed });
      return;
    }

    setBurst((prev) =>
      prev ? { ...prev, at: frac } : { at: frac, seed: Math.random() * 10_000 }
    );
  };

  useEffect(() => {
    if (reduced) return;
    const onMove = (event: PointerEvent) => syncRef.current(event.clientX, event.clientY);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced, interacting]);

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      ref={rootRef}
      className={`warp-brand inline-flex items-baseline select-none ${className}`}
      aria-hidden="true"
    >
      {chars.map((char, index) => {
        const amount = burst ? falloff(Math.abs(index - burst.at)) : 0;
        const distort =
          interacting && burst ? pointerDistort(amount, burst.seed, index) : REST;
        const spin = spins[index] ?? { key: 0, ...IDLE_SPIN };

        return (
          <span
            key={`${char}-${index}`}
            ref={(node) => {
              letterRefs.current[index] = node;
            }}
            className="inline-block"
          >
            <FlipLetter
              char={char}
              spin={spin}
              distort={distort}
              interacting={interacting}
            />
          </span>
        );
      })}
    </span>
  );
}
