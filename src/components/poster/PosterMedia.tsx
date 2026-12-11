import { useEffect, useMemo, useRef } from 'react';
import { toSogkiImageProxyUrl } from '../../utils/imageLinks';
import { BAYER_4, DITHER_INK, writeRgb, type Rgb } from '../../lib/dither';

type PosterMediaProps = {
  src?: string | null;
  alt: string;
  className?: string;
  poster?: boolean;
};

type Corner = 'tl' | 'tr' | 'bl' | 'br';

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

type Patch = {
  corner: Corner;
  /** How far the patch reaches into the frame (0–1). */
  reachX: number;
  reachY: number;
  /** Squash the falloff — higher = sharper tip, lower = softer wash. */
  power: number;
  density: number;
  ox: number;
  oy: number;
  ink: Rgb;
  maxAlpha: number;
};

/** Build a distinct patch recipe from the image URL seed. */
function makePatch(seed: number): Patch {
  const rand = mulberry32(seed);
  const corners: Corner[] = ['tl', 'tr', 'bl', 'br'];
  // Shuffle so first pick isn't biased by array order alone.
  for (let i = corners.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [corners[i], corners[j]] = [corners[j]!, corners[i]!];
  }

  return {
    corner: corners[0]!,
    // Asymmetric reach so patches don't share the same footprint.
    reachX: 0.22 + rand() * 0.2,
    reachY: 0.2 + rand() * 0.22,
    power: 0.75 + rand() * 1.1,
    density: 0.55 + rand() * 0.3,
    ox: Math.floor(rand() * 4),
    oy: Math.floor(rand() * 4),
    ink: rand() > 0.45 ? DITHER_INK.pulse : DITHER_INK.deep,
    maxAlpha: 130 + Math.floor(rand() * 60),
  };
}

/**
 * Darkened photo + one quiet Bayer corner patch unique per `src`.
 * Hover clears the patch and restores brightness.
 */
export function PosterMedia({ src, alt, className = '' }: PosterMediaProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const seed = useMemo(() => (src ? hashSeed(src) : 0), [src]);
  const patch = useMemo(() => makePatch(seed ^ 0x9e3779b9), [seed]);

  useEffect(() => {
    if (!src) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const paint = () => {
      const cssW = Math.max(parent.clientWidth, 1);
      const cssH = Math.max(parent.clientHeight, 1);
      const cell = 3;
      const w = Math.max(24, Math.ceil(cssW / cell));
      const h = Math.max(18, Math.ceil(cssH / cell));

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      const frame = ctx.createImageData(w, h);
      const { corner, reachX, reachY, power, density, ox, oy, ink, maxAlpha } = patch;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const nx = x / Math.max(w - 1, 1);
          const ny = y / Math.max(h - 1, 1);

          let dx = 1;
          let dy = 1;
          if (corner === 'tl') {
            dx = nx / reachX;
            dy = ny / reachY;
          } else if (corner === 'tr') {
            dx = (1 - nx) / reachX;
            dy = ny / reachY;
          } else if (corner === 'bl') {
            dx = nx / reachX;
            dy = (1 - ny) / reachY;
          } else {
            dx = (1 - nx) / reachX;
            dy = (1 - ny) / reachY;
          }

          const dist = Math.hypot(dx, dy);
          if (dist > 1) {
            writeRgb(frame.data, i, [0, 0, 0], 0);
            continue;
          }

          const falloff = Math.pow(1 - dist, power);
          const threshold = (BAYER_4[(y + oy) & 3]![(x + ox) & 3]! + 0.5) / 16;
          if (falloff * density <= threshold) {
            writeRgb(frame.data, i, [0, 0, 0], 0);
            continue;
          }

          const alpha = Math.min(maxAlpha, Math.floor(55 + falloff * maxAlpha));
          writeRgb(frame.data, i, ink, alpha);
        }
      }

      ctx.clearRect(0, 0, w, h);
      ctx.putImageData(frame, 0, 0);
    };

    paint();
    const observer = new ResizeObserver(() => paint());
    observer.observe(parent);
    return () => observer.disconnect();
  }, [src, patch]);

  if (!src) {
    return <div className={`poster-media-wrap aspect-[16/10] bg-[#120f1c] ${className}`} />;
  }

  return (
    <div className={`poster-media-wrap group/media relative ${className}`}>
      <img
        src={toSogkiImageProxyUrl(src)}
        alt={alt}
        className="poster-media-photo h-full w-full object-cover object-top"
        loading="lazy"
        data-raw-src={src}
        onError={(event) => {
          const el = event.target as HTMLImageElement;
          const raw = el.dataset.rawSrc;
          if (raw && el.src !== raw) el.src = raw;
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className="poster-media-dither pointer-events-none absolute inset-0 h-full w-full"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}
