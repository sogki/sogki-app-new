import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { useSiteData } from '../context/SiteDataContext';
import { getActivePortfolioProjects } from '../lib/siteData';
import { DITHER_INK, ditherTone, writeRgb } from '../lib/dither';
import {
  easeEnter,
  easeMove,
  fadeUp,
  sectionViewport,
  springSnappy,
} from '../lib/motionPresets';
import { getMotionAwareScrollBehavior } from '../utils/motion';
import { BayerWash } from './poster/BayerWash';

const FREQ_MIN = 87.5;
const FREQ_MAX = 108.0;

type FrequencyBand = {
  id: string;
  label: string;
  labelJp: string;
  hz: number;
  projectIds: string[];
  projectTitles: string[];
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function hzToT(hz: number) {
  return (hz - FREQ_MIN) / (FREQ_MAX - FREQ_MIN);
}

function tToHz(t: number) {
  return FREQ_MIN + clamp(t, 0, 1) * (FREQ_MAX - FREQ_MIN);
}

function formatHz(hz: number) {
  return hz.toFixed(1);
}

function buildBands(
  projects: ReturnType<typeof getActivePortfolioProjects>
): FrequencyBand[] {
  const bands: FrequencyBand[] = [];

  const main = projects.filter((p) => p.tier === 'main');
  if (main.length) {
    bands.push({
      id: 'main',
      label: 'Main',
      labelJp: '主信号',
      hz: 88.1,
      projectIds: main.map((p) => p.id),
      projectTitles: main.map((p) => p.title),
    });
  }

  const featured = projects.filter((p) => p.tier === 'featured');
  if (featured.length) {
    bands.push({
      id: 'featured',
      label: 'Featured',
      labelJp: '特集',
      hz: 94.4,
      projectIds: featured.map((p) => p.id),
      projectTitles: featured.map((p) => p.title),
    });
  }

  const techCounts = new Map<string, { count: number; ids: string[]; titles: string[] }>();
  for (const project of projects) {
    for (const tech of project.technologies ?? []) {
      const key = tech.trim();
      if (!key) continue;
      const entry = techCounts.get(key) ?? { count: 0, ids: [], titles: [] };
      entry.count += 1;
      if (!entry.ids.includes(project.id)) {
        entry.ids.push(project.id);
        entry.titles.push(project.title);
      }
      techCounts.set(key, entry);
    }
  }

  const topTech = [...techCounts.entries()]
    .sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]))
    .slice(0, 5);

  topTech.forEach(([tech, data], index) => {
    bands.push({
      id: `tech-${tech.toLowerCase().replace(/\s+/g, '-')}`,
      label: tech,
      labelJp: '技術',
      hz: Number((101.2 + index * 1.7).toFixed(1)),
      projectIds: data.ids,
      projectTitles: data.titles.slice(0, 3),
    });
  });

  if (!bands.length) {
    bands.push({
      id: 'all',
      label: 'Everything',
      labelJp: '全部',
      hz: 108.0,
      projectIds: projects.map((p) => p.id),
      projectTitles: projects.slice(0, 3).map((p) => p.title),
    });
  }

  return bands.sort((a, b) => a.hz - b.hz);
}

function nearestBand(hz: number, bands: FrequencyBand[]) {
  let best = bands[0]!;
  let bestDist = Math.abs(best.hz - hz);
  for (const band of bands) {
    const d = Math.abs(band.hz - hz);
    if (d < bestDist) {
      best = band;
      bestDist = d;
    }
  }
  return { band: best, dist: bestDist };
}

/** Detune static — louder between stations, quiet when locked. */
function TuningStatic({
  detune,
  reduced,
}: {
  detune: number;
  reduced: boolean | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const detuneRef = useRef(detune);
  detuneRef.current = detune;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const paint = (t: number) => {
      const parent = canvas.parentElement;
      const cssW = Math.max(parent?.clientWidth || 320, 1);
      const cssH = Math.max(parent?.clientHeight || 64, 1);
      const w = 160;
      const h = Math.max(20, Math.round(160 * (cssH / cssW)));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const strength = detuneRef.current;
      const image = ctx.createImageData(w, h);
      const dark = DITHER_INK.void;
      const light = DITHER_INK.mist;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const noise =
            0.35 +
            0.45 * Math.sin(x * 0.7 + t * 18 + y * 0.3) *
              Math.sin(y * 1.1 - t * 14 + x * 0.2);
          const sweep = Math.abs(((x / w + t * 0.35) % 1) - 0.5) * 2;
          const tone = clamp(noise * strength * (0.55 + sweep * 0.45), 0, 1);
          const rgb = ditherTone(tone, x, y, dark, light, 4);
          const a = Math.round(40 + strength * 180);
          writeRgb(image.data, (y * w + x) * 4, rgb, a);
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    paint(0);
    if (reduced) return;

    const start = performance.now();
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 50) {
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
      style={{ imageRendering: 'pixelated', opacity: 0.85 }}
    />
  );
}

export default function WorkFrequency() {
  const { projects: rawProjects, isLoading } = useSiteData();
  const reduced = useReducedMotion();
  const projects = useMemo(
    () => getActivePortfolioProjects(rawProjects),
    [rawProjects]
  );
  const bands = useMemo(() => buildBands(projects), [projects]);

  const scaleRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [displayHz, setDisplayHz] = useState(bands[0]?.hz ?? 88.1);
  const [lockedId, setLockedId] = useState(bands[0]?.id ?? '');
  const [detune, setDetune] = useState(0);

  const tuneT = useMotionValue(hzToT(bands[0]?.hz ?? 88.1));
  const springT = useSpring(tuneT, {
    stiffness: reduced ? 500 : 180,
    damping: reduced ? 50 : 22,
    mass: 1,
  });
  const needlePct = useMotionValue(`${hzToT(bands[0]?.hz ?? 88.1) * 100}%`);

  useMotionValueEvent(springT, 'change', (t) => {
    const hz = tToHz(t);
    setDisplayHz(hz);
    needlePct.set(`${clamp(t, 0, 1) * 100}%`);

    const { band, dist } = nearestBand(hz, bands);
    // Lock when within ~0.35 MHz; detune 0→1 as you leave the station.
    const lockRadius = 0.45;
    const nextDetune = clamp(dist / lockRadius, 0, 1);
    setDetune(draggingRef.current ? Math.max(0.25, nextDetune) : nextDetune);
    if (dist < lockRadius) {
      setLockedId(band.id);
    }
  });

  const active = bands.find((b) => b.id === lockedId) ?? bands[0];

  const ticks = useMemo(() => {
    const marks: { hz: number; major: boolean }[] = [];
    for (let hz = Math.ceil(FREQ_MIN); hz <= FREQ_MAX; hz += 1) {
      marks.push({ hz, major: hz % 2 === 0 });
    }
    return marks;
  }, []);

  useEffect(() => {
    if (!bands.length) return;
    const first = bands[0]!;
    tuneT.set(hzToT(first.hz));
    setDisplayHz(first.hz);
    setLockedId(first.id);
    setDetune(0);
  }, [bands, tuneT]);

  if (isLoading || !projects.length || !active) return null;

  const scrollToWork = () => {
    document.getElementById('projects')?.scrollIntoView({
      behavior: getMotionAwareScrollBehavior(),
      block: 'start',
    });
  };

  const setFromClientX = (clientX: number) => {
    const el = scaleRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const t = clamp((clientX - rect.left) / rect.width, 0, 1);
    tuneT.set(t);
  };

  const snapToNearest = () => {
    const hz = tToHz(tuneT.get());
    const { band } = nearestBand(hz, bands);
    const target = hzToT(band.hz);
    if (reduced) {
      tuneT.set(target);
      setLockedId(band.id);
      setDetune(0);
      return;
    }
    animate(tuneT, target, {
      type: 'spring',
      stiffness: 220,
      damping: 24,
      mass: 1,
    });
    setLockedId(band.id);
  };

  const tuneToBand = (band: FrequencyBand) => {
    const target = hzToT(band.hz);
    if (reduced) {
      tuneT.set(target);
      setLockedId(band.id);
      setDetune(0);
      return;
    }
    animate(tuneT, target, {
      type: 'spring',
      stiffness: 200,
      damping: 26,
      mass: 1,
    });
    setLockedId(band.id);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromClientX(e.clientX);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    setFromClientX(e.clientX);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    snapToNearest();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = bands.findIndex((b) => b.id === lockedId);
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = bands[Math.min(bands.length - 1, Math.max(0, idx) + 1)];
      if (next) tuneToBand(next);
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const prev = bands[Math.max(0, (idx < 0 ? 0 : idx) - 1)];
      if (prev) tuneToBand(prev);
    }
    if (e.key === 'Home') {
      e.preventDefault();
      if (bands[0]) tuneToBand(bands[0]);
    }
    if (e.key === 'End') {
      e.preventDefault();
      const last = bands[bands.length - 1];
      if (last) tuneToBand(last);
    }
  };

  const signalStrength = 1 - detune;

  return (
    <section id="frequency" className="relative overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden opacity-50">
        <BayerWash variant="band" resolution={180} opacity={0.8} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-void" />
      </div>

      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={sectionViewport}
          variants={fadeUp}
          className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="font-jp text-base text-mist">周波数</p>
            <p className="font-micro mt-2 text-mist/70">03.5 / FREQUENCY</p>
            <h2 className="font-display mt-3 text-5xl text-ink sm:text-6xl">Work Frequency</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
              Drag the dial.
            </p>
          </div>
          <button type="button" onClick={scrollToWork} className="btn-ghost self-start text-sm">
            Jump to projects
          </button>
        </motion.div>

        <div className="border border-mist/30 bg-void">
          {/* Readout header */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-mist/20 px-4 py-4 sm:px-5">
            <div>
              <p className="font-micro text-mist/70">FM · PORTFOLIO</p>
              <div className="mt-2 flex items-baseline gap-2">
                <motion.span
                  className="font-mono text-4xl tabular-nums tracking-tight text-ink sm:text-5xl"
                  animate={
                    dragging
                      ? { opacity: [1, 0.72, 1] }
                      : { opacity: 1 }
                  }
                  transition={
                    dragging
                      ? { duration: 0.28, repeat: Infinity, ease: 'linear' }
                      : { duration: 0.2 }
                  }
                >
                  {formatHz(displayHz)}
                </motion.span>
                <span className="font-mono text-sm text-mist/70">MHz</span>
              </div>
            </div>

            <div className="min-w-[9rem]">
              <p className="font-micro mb-2 text-white/45">SIGNAL</p>
              <div className="flex h-3 items-end gap-0.5">
                {Array.from({ length: 12 }).map((_, i) => {
                  const lit = signalStrength > i / 12;
                  return (
                    <motion.span
                      key={i}
                      className="w-1.5 flex-1 border border-mist/25"
                      animate={{
                        height: 6 + i * 1.6,
                        backgroundColor: lit
                          ? i > 8
                            ? 'rgba(196,181,253,0.95)'
                            : 'rgba(124,58,237,0.9)'
                          : 'rgba(7,6,12,1)',
                      }}
                      transition={{ duration: 0.18, ease: easeEnter }}
                    />
                  );
                })}
              </div>
              <p className="font-micro mt-2 text-white/40">
                {detune < 0.2 ? 'LOCKED' : dragging ? 'TUNING' : 'OFF AIR'}
              </p>
            </div>
          </div>

          {/* Analog scale — hero interaction */}
          <div className="relative border-b border-mist/20 p-4 sm:p-5">
            <div className="relative h-16 overflow-hidden border border-mist/25 bg-[#090812] sm:h-20">
              <TuningStatic detune={detune} reduced={reduced} />

              <div
                ref={scaleRef}
                role="slider"
                tabIndex={0}
                aria-valuemin={FREQ_MIN}
                aria-valuemax={FREQ_MAX}
                aria-valuenow={Number(displayHz.toFixed(1))}
                aria-valuetext={`${formatHz(displayHz)} MHz — ${active.label}`}
                aria-label="Frequency tuner"
                className="absolute inset-0 cursor-ew-resize touch-none outline-none focus-visible:ring-1 focus-visible:ring-mist"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onKeyDown={onKeyDown}
              >
                {/* Tick marks */}
                <div className="pointer-events-none absolute inset-x-3 bottom-2 top-3 sm:inset-x-4">
                  {ticks.map(({ hz, major }) => (
                    <span
                      key={hz}
                      className="absolute bottom-0 w-px bg-mist/35"
                      style={{
                        left: `${hzToT(hz) * 100}%`,
                        height: major ? '42%' : '22%',
                      }}
                    />
                  ))}
                  {bands.map((band) => (
                    <span
                      key={band.id}
                      className="absolute bottom-0 w-0.5 bg-pulse"
                      style={{
                        left: `${hzToT(band.hz) * 100}%`,
                        height: '58%',
                      }}
                      title={band.label}
                    />
                  ))}
                </div>

                {/* Needle */}
                <motion.div
                  className="pointer-events-none absolute bottom-0 top-0 w-px bg-ink"
                  style={{ left: needlePct, x: '-50%' }}
                >
                  <motion.span
                    className="absolute left-1/2 top-1 h-3 w-3 -translate-x-1/2 border border-mist bg-pulse"
                    animate={
                      dragging
                        ? { scale: 1.15 }
                        : detune < 0.2
                          ? { scale: 1 }
                          : { scale: 0.92 }
                    }
                    transition={springSnappy}
                  />
                  <span className="absolute inset-y-0 left-1/2 w-4 -translate-x-1/2 bg-gradient-to-r from-transparent via-pulse/25 to-transparent" />
                </motion.div>
              </div>
            </div>

            <div className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
              <span>{FREQ_MIN.toFixed(1)}</span>
              <span>drag or use arrows</span>
              <span>{FREQ_MAX.toFixed(1)}</span>
            </div>
          </div>

          {/* Station readout */}
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="border-b border-mist/20 p-4 sm:p-5 lg:border-b-0 lg:border-r">
              <p className="font-micro mb-3 text-white/45">PRESETS</p>
              <div className="flex flex-wrap gap-2">
                {bands.map((band) => {
                  const on = band.id === lockedId && detune < 0.25;
                  return (
                    <button
                      key={band.id}
                      type="button"
                      onClick={() => tuneToBand(band)}
                      className={`border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                        on
                          ? 'border-mist bg-[#7c3aed]/25 text-ink'
                          : 'border-mist/25 bg-panel text-white/55 hover:border-mist/50 hover:text-ink'
                      }`}
                      aria-pressed={on}
                    >
                      {formatHz(band.hz)}
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.div
              key={active.id}
              className="p-4 sm:p-5"
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1 - detune * 0.35, y: 0 }}
              transition={{ duration: 0.36, ease: easeMove }}
            >
              <p className="font-jp text-sm text-mist">{active.labelJp}</p>
              <h3 className="font-display mt-2 text-3xl text-ink">{active.label}</h3>
              <p className="mt-3 font-micro text-white/45">
                {active.projectIds.length} project
                {active.projectIds.length === 1 ? '' : 's'} · {formatHz(active.hz)} MHz
              </p>
              <ul className="mt-4 space-y-2 border-t border-mist/20 pt-4">
                {active.projectTitles.map((title) => (
                  <li key={title} className="text-sm text-white/75">
                    {title}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
