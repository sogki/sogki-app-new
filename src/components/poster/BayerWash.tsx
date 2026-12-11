import { useEffect, useRef } from 'react';
import { DITHER_INK, ditherTone, washTone, writeRgb, type WashVariant } from '../../lib/dither';

type BayerWashProps = {
  className?: string;
  variant?: WashVariant;
  /** Internal buffer width — keep low for crisp pixels when scaled up. */
  resolution?: number;
  animate?: boolean;
  opacity?: number;
};

export function BayerWash({
  className = '',
  variant = 'hero',
  resolution = 160,
  animate = true,
  opacity = 1,
}: BayerWashProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = animate && !reduced;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const paint = (timeSec: number) => {
      const parent = canvas.parentElement;
      const cssW = Math.max(parent?.clientWidth || window.innerWidth, 1);
      const cssH = Math.max(parent?.clientHeight || window.innerHeight, 1);
      // Keep buffer aspect close to the display box so scaled pixels stay square.
      const aspect = cssH / cssW;
      const w = resolution;
      const h = Math.max(24, Math.round(resolution * aspect));

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const image = ctx.createImageData(w, h);
      const dark = DITHER_INK.void;
      const light =
        variant === 'footer' || variant === 'horizon' || variant === 'band'
          ? DITHER_INK.deep
          : DITHER_INK.pulse;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const tone = washTone(x, y, w, h, timeSec, variant);
          const rgb = ditherTone(tone, x, y, dark, light, 8);
          writeRgb(image.data, (y * w + x) * 4, rgb);
        }
      }

      ctx.putImageData(image, 0, 0);
    };

    paint(0);

    if (!shouldAnimate) return;

    const start = performance.now();
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 80) {
        paint((now - start) / 1000);
        last = now;
      }
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);

    const onResize = () => paint((performance.now() - start) / 1000);
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [animate, resolution, variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ imageRendering: 'pixelated', opacity }}
    />
  );
}
