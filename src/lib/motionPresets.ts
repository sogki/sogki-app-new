export const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const sectionViewport = {
  once: true,
  amount: 0.22,
} as const;

export const sectionRevealTransition = {
  duration: 0.7,
  ease: smoothEase,
};

export const staggerContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
};

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: smoothEase },
  },
};

export const clipReveal = {
  hidden: { opacity: 0, clipPath: 'inset(0 0 18% 0)' },
  show: {
    opacity: 1,
    clipPath: 'inset(0 0 0% 0)',
    transition: { duration: 0.75, ease: smoothEase },
  },
};
