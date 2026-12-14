/**
 * Portfolio motion personality: Calm–Sharp / Premium Tech
 * From animation-principles + motion-art-direction.
 *
 * Signal Trio rules (reuse these tokens only — do not invent new curves):
 * - Tone: Calm–Sharp / Premium Tech
 * - Enter: easeEnter | Exit: easeExit | Move: easeMove
 * - Base unit 0.4s (micro 0.2 / UI 0.4 / hero 0.6–0.8)
 * - Intensity: UI travel ≤24px; grain = texture only; one hero beat at a time
 * - Ident once per session; Signal Field ambient; Frequency dial = interactive wow
 * - Reduced motion: static frames / instant cuts, no pointer-tracking loops
 */

/** Enter / appear — easeOutExpo (premium arrival) */
export const easeEnter: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Move / reposition — easeInOutCubic */
export const easeMove: [number, number, number, number] = [0.65, 0, 0.35, 1];

/** Exit — easeInExpo */
export const easeExit: [number, number, number, number] = [0.7, 0, 0.84, 0];

/** Legacy alias — keep imports working; maps to enter curve */
export const smoothEase = easeEnter;

export const sectionViewport = {
  once: true,
  amount: 0.22,
} as const;

/** UI region / section enter (200–400ms band, slightly long for large blocks) */
export const sectionRevealTransition = {
  duration: 0.48,
  ease: easeEnter,
};

/** Hero / large element (400–800ms) */
export const heroRevealTransition = {
  duration: 0.62,
  ease: easeEnter,
};

/** Micro copy / labels (snappy) */
export const microRevealTransition = {
  duration: 0.32,
  ease: easeEnter,
};

/**
 * Stagger: 55ms between children, short lead-in.
 * Cap: ~5–6 items stay under ~700ms total reveal.
 */
export const staggerContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.055, delayChildren: 0.04 },
  },
};

/** Dense grids — tighter stagger so the tail doesn't drag */
export const staggerGrid = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.03, delayChildren: 0.02 },
  },
};

/** Body / support text enter */
export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: easeEnter },
  },
};

/** Brand / display title — more travel + longer settle (weight) */
export const fadeUpHero = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.62, ease: easeEnter },
  },
};

/** Micro eyebrow / meta — light and fast */
export const fadeUpMicro = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: easeEnter },
  },
};

/**
 * Secondary follow-through for CTA groups:
 * lands after primary copy (overlapping action).
 */
export const fadeUpFollow = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: easeEnter, delay: 0.04 },
  },
};

export const clipReveal = {
  hidden: { opacity: 0, clipPath: 'inset(0 0 14% 0)' },
  show: {
    opacity: 1,
    clipPath: 'inset(0 0 0% 0)',
    transition: { duration: 0.55, ease: easeEnter },
  },
};

/** Interactive spring — buttons, chips, gesture settle */
export const springSnappy = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 32,
  mass: 1,
};
