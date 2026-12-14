import { useEffect, useRef, type RefObject } from 'react';
import { DITHER_INK, ditherTone, signalTone, writeRgb } from '../../lib/dither';

type SignalFieldProps = {
  className?: string;
  /** Element that receives pointer tracking (hero section). */
  trackRef?: RefObject<HTMLElement | null>;
  /** Internal buffer width — keep low for crisp upscaled pixels. */
  resolution?: number;
  opacity?: number;
};

/**
 * Ambient Bayer signal field — texture only.
 * Pointer hotspot densifies grain; brand type stays the hero.
 */
export function SignalField({
  className = '',
  trackRef,
  resolution = 140,
  opacity = 0.55,
}: SignalFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const pointerRef = useRef({ x: 0.72, y: 0.38 });
  const targetRef = useRef({ x: 0.72, y: 0.38 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const paintHost = canvas.parentElement;
    if (!paintHost) return;

    const track = trackRef?.current ?? paintHost;

    const paint = (timeSec: number) => {
      const cssW = Math.max(paintHost.clientWidth || window.innerWidth, 1);
      const cssH = Math.max(paintHost.clientHeight || window.innerHeight, 1);
      const aspect = cssH / cssW;
      const w = resolution;
      const h = Math.max(24, Math.round(resolution * aspect));

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const p = pointerRef.current;
      const tg = targetRef.current;
      p.x += (tg.x - p.x) * 0.12;
      p.y += (tg.y - p.y) * 0.12;

      const image = ctx.createImageData(w, h);
      const dark = DITHER_INK.void;
      const light = DITHER_INK.pulse;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const tone = signalTone(x, y, w, h, timeSec, p.x, p.y);
          const rgb = ditherTone(tone, x, y, dark, light, 8);
          writeRgb(image.data, (y * w + x) * 4, rgb);
        }
      }

      ctx.putImageData(image, 0, 0);
    };

    paint(0);

    if (reduced) {
      const onResize = () => paint(0);
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = track.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      };
    };

    const onPointerLeave = () => {
      targetRef.current = { x: 0.72, y: 0.38 };
    };

    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerleave', onPointerLeave);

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
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [resolution, trackRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ imageRendering: 'pixelated', opacity }}
    />
  );
}
