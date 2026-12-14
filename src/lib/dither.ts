/** Ordered Bayer dither helpers for purple void ↔ pulse washes and posterized media. */

export const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

export const BAYER_8: number[][] = (() => {
  let m: number[][] = [
    [0, 2],
    [3, 1],
  ];
  while (m.length < 8) {
    const n = m.length;
    m = Array.from({ length: 2 * n }, (_, y) =>
      Array.from({ length: 2 * n }, (_, x) => {
        const q = [[0, 2], [3, 1]] as const;
        return 4 * m[y % n]![x % n]! + q[(y / n) | 0]![(x / n) | 0]!;
      })
    );
  }
  return m;
})();

export type Rgb = readonly [number, number, number];

export const DITHER_INK = {
  void: [7, 6, 12] as Rgb,
  panel: [12, 10, 20] as Rgb,
  pulse: [124, 58, 237] as Rgb,
  mist: [167, 139, 250] as Rgb,
  deep: [76, 29, 149] as Rgb,
};

export function luminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function bayerThreshold4(x: number, y: number): number {
  return (BAYER_4[y & 3]![x & 3]! + 0.5) / 16;
}

export function bayerThreshold8(x: number, y: number): number {
  return (BAYER_8[y & 7]![x & 7]! + 0.5) / 64;
}

/** Map a 0–1 tone through Bayer into one of two inks. */
export function ditherTone(
  tone: number,
  x: number,
  y: number,
  dark: Rgb,
  light: Rgb,
  matrix: 4 | 8 = 8
): Rgb {
  const t = matrix === 4 ? bayerThreshold4(x, y) : bayerThreshold8(x, y);
  return tone > t ? light : dark;
}

export type WashVariant = 'hero' | 'band' | 'corner' | 'horizon' | 'footer' | 'leftFade';

/** Soft radial + diagonal field used by BayerWash (0 dark → 1 light). */
export function washTone(
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  variant: WashVariant = 'hero'
): number {
  const nx = x / Math.max(w - 1, 1);
  const ny = y / Math.max(h - 1, 1);
  const drift = 0.08 * Math.sin(t * 0.35);

  if (variant === 'band') {
    // Horizontal strip: denser through the middle, soft falloff vertically.
    const vertical = 1 - Math.abs(ny - 0.45) * 1.6;
    return Math.min(1, Math.max(0, nx * 0.35 + vertical * 0.7 + drift * 0.4));
  }
  if (variant === 'horizon') {
    // Left → right wash: dense on the left, easing right; drift animates the front.
    const sweep = 0.14 * Math.sin(t * 0.55);
    const edge = 0.62 + sweep;
    const falloff = Math.max(0, 1 - nx / Math.max(edge, 0.2));
    const vertical = 1 - Math.abs(ny - 0.5) * 0.55;
    return Math.min(1, Math.max(0, falloff * 0.95 * vertical + drift * 0.2));
  }
  if (variant === 'leftFade') {
    // Strong at the left edge, still present past 30%, then a long soft tail.
    const sweep = 0.035 * Math.sin(t * 0.5);
    const head = Math.max(0, 1 - nx / (0.42 + sweep));
    const tail = Math.max(0, 1 - nx / (0.78 + sweep));
    const shaped = Math.pow(head, 1.15) * 0.62 + Math.pow(tail, 2.6) * 0.22;
    const vertical = 1 - Math.abs(ny - 0.48) * 0.28;
    return Math.min(1, Math.max(0, shaped * vertical));
  }
  if (variant === 'footer') {
    // Bottom corners + light bottom edge; clearly quieter through center.
    const left = Math.hypot(nx - 0.02, ny - 1.05);
    const right = Math.hypot(nx - 0.98, ny - 1.05);
    const corner = Math.max(0, 1 - Math.min(left, right) * 1.15);
    const bottomBand = Math.max(0, 1 - (1 - ny) * 4.2);
    const edgeBias = Math.pow(Math.abs(nx - 0.5) * 2, 1.55); // ~0 center → 1 edges
    const midQuiet = 0.18 + 0.82 * edgeBias;
    return Math.min(
      1,
      Math.max(0, corner * 0.9 * midQuiet + bottomBand * 0.35 * midQuiet + drift * 0.12)
    );
  }
  if (variant === 'corner') {
    const d = Math.hypot(nx - 0.85, ny - 0.15);
    return Math.min(1, Math.max(0, 1 - d * 1.15 + drift * 0.5));
  }

  // Hero: dense pulse on the right, void on the left — matches the reference silhouette.
  const radial = Math.hypot(nx - (0.78 + drift), ny - 0.42);
  const base = 1 - Math.min(1, radial * 1.05);
  const diag = nx * 0.55 + (1 - ny) * 0.2;
  return Math.min(1, Math.max(0, base * 0.75 + diag * 0.45));
}

/**
 * Pointer-reactive signal field tone (0–1).
 * Soft ambient drift + radial hotspot around normalized pointer (px, py).
 */
export function signalTone(
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  px: number,
  py: number
): number {
  const nx = x / Math.max(w - 1, 1);
  const ny = y / Math.max(h - 1, 1);
  const driftX = 0.04 * Math.sin(t * 0.4);
  const driftY = 0.03 * Math.cos(t * 0.32);
  const cx = Math.min(1, Math.max(0, px + driftX * 0.15));
  const cy = Math.min(1, Math.max(0, py + driftY * 0.15));

  const dist = Math.hypot(nx - cx, ny - cy);
  const hotspot = Math.max(0, 1 - dist * 1.85);
  const ambient = 0.12 + 0.1 * Math.sin(t * 0.55 + nx * 2.2 + ny);
  const vignette = 1 - Math.hypot(nx - 0.5, ny - 0.55) * 0.35;

  return Math.min(1, Math.max(0, hotspot * 0.92 + ambient * 0.35) * vignette);
}

export function writeRgb(data: Uint8ClampedArray, i: number, rgb: Rgb, a = 255) {
  data[i] = rgb[0];
  data[i + 1] = rgb[1];
  data[i + 2] = rgb[2];
  data[i + 3] = a;
}

/** Posterize ImageData into a limited purple palette via Bayer. */
export function posterizeImageData(imageData: ImageData, steps = 4) {
  const { data, width, height } = imageData;
  const palette: Rgb[] = [
    DITHER_INK.void,
    DITHER_INK.panel,
    DITHER_INK.deep,
    DITHER_INK.pulse,
    DITHER_INK.mist,
  ];
  const max = Math.max(steps - 1, 1);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const lum = luminance(data[i]!, data[i + 1]!, data[i + 2]!);
      const stepped = Math.round(lum * max) / max;
      const threshold = bayerThreshold4(x, y);
      const nudged = Math.min(1, Math.max(0, stepped + (threshold - 0.5) * 0.18));
      const idx = Math.min(palette.length - 1, Math.round(nudged * (palette.length - 1)));
      writeRgb(data, i, palette[idx]!);
    }
  }
}
