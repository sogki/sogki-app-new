import { useMemo } from 'react';
import { motion } from 'framer-motion';

const COLORS = ['#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ede9fe', '#ffffff'];

type Piece = {
  left: number;
  width: number;
  height: number;
  color: string;
  drift: number;
  sway: number;
  spin: number;
  delay: number;
  duration: number;
};

function makePieces(count: number): Piece[] {
  return Array.from({ length: count }, () => {
    const strip = Math.random() < 0.4;
    const size = 6 + Math.random() * 6;
    return {
      left: Math.random() * 100,
      width: strip ? size * 0.45 : size,
      height: strip ? size * 1.8 : size,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      drift: (Math.random() - 0.5) * 160,
      sway: 18 + Math.random() * 30,
      spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540),
      delay: Math.random() * 0.35,
      duration: 2.2 + Math.random() * 1.3,
    };
  });
}

/** Full-screen confetti shower. Mount it with a fresh `key` to fire again. */
export function Confetti({ count = 90 }: { count?: number }) {
  const pieces = useMemo(() => makePieces(count), [count]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-0"
          style={{ left: `${p.left}%`, width: p.width, height: p.height, background: p.color }}
          initial={{ y: '-5vh', x: 0, rotate: 0, opacity: 1 }}
          animate={{
            y: '105vh',
            x: [0, p.sway + p.drift / 3, -p.sway + (p.drift * 2) / 3, p.drift],
            rotate: p.spin,
            opacity: [1, 1, 1, 0],
          }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}
