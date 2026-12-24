import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { ArrowRight, Check, Gift, Loader2, Lock } from 'lucide-react';
import { easeEnter } from '../../lib/motionPresets';

type GiftCardProps = {
  /** Zero-based card position; displayed as a one-based number. */
  index: number;
  /** Set once the card has been flipped. */
  label?: string;
  /** Another card is open or the cooldown is running. */
  locked: boolean;
  /** This card's reveal request is in flight. */
  pending: boolean;
  /** Single-pick pages: what this card held, shown greyed out after the pick. */
  missedLabel?: string;
  onReveal: (index: number) => void;
};

const BURST = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + (i % 2 ? 0.18 : -0.12);
  const distance = 92 + ((i * 37) % 48);
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: i % 3 === 0 ? 9 : 6,
    color: i % 2 ? '#c4b5fd' : '#8b5cf6',
    rotate: (i % 2 ? 1 : -1) * (90 + i * 12),
  };
});

/** Square confetti in the site's pulse/mist palette, fired once on reveal. */
function RevealBurst() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      {BURST.map((p, i) => (
        <motion.span
          key={i}
          className="absolute"
          style={{ width: p.size, height: p.size, background: p.color }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, scale: [0, 1.2, 1], opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{ duration: 0.8, ease: easeEnter, delay: 0.3 }}
        />
      ))}
    </div>
  );
}

/** Two crossing ribbons, so the face-down card reads as a wrapped present. */
function Ribbon({ active }: { active: boolean }) {
  const tone = active ? 'bg-pulse/70' : 'bg-mist/15';
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <span className={`absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 transition-colors duration-300 ${tone}`} />
      <span className={`absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 transition-colors duration-300 ${tone}`} />
    </div>
  );
}

export function GiftCard({ index, label, locked, pending, missedLabel, onReveal }: GiftCardProps) {
  const reduced = useReducedMotion();
  const revealed = label !== undefined;
  const missed = !revealed && missedLabel !== undefined;
  const faceUp = revealed || missed;
  const disabled = faceUp || locked || pending;
  const number = String(index + 1).padStart(2, '0');

  // Celebrate only when this card flips during the session, not for cards loaded already open.
  const wasRevealed = useRef(revealed);
  const [celebrate, setCelebrate] = useState(false);
  useEffect(() => {
    if (revealed && !wasRevealed.current && !reduced) {
      setCelebrate(true);
      const t = window.setTimeout(() => setCelebrate(false), 1300);
      wasRevealed.current = true;
      return () => window.clearTimeout(t);
    }
    wasRevealed.current = revealed;
  }, [revealed, reduced]);

  const tiltX = useSpring(useMotionValue(0), { stiffness: 220, damping: 20 });
  const tiltY = useSpring(useMotionValue(0), { stiffness: 220, damping: 20 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || disabled || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(px * 10);
    tiltX.set(-py * 10);
  };
  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  useEffect(() => {
    if (disabled) {
      tiltX.set(0);
      tiltY.set(0);
    }
  }, [disabled, tiltX, tiltY]);

  const faceBase = 'absolute inset-0 overflow-hidden [backface-visibility:hidden]';

  return (
    <motion.div
      className="relative [perspective:1200px]"
      initial={reduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: easeEnter, delay: reduced ? 0 : Math.min(index * 0.06, 0.42) }}
      onPointerMove={handleMove}
      onPointerLeave={resetTilt}
    >
      <motion.div style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}>
        <motion.button
          type="button"
          disabled={faceUp || pending}
          aria-label={
            revealed
              ? `Card ${index + 1}: ${label}`
              : missed
                ? `Card ${index + 1} (locked): ${missedLabel}`
                : `Reveal card ${index + 1}`
          }
          onClick={() => onReveal(index)}
          className="group relative block aspect-[3/4] w-full cursor-pointer text-left outline-none focus-visible:ring-2 focus-visible:ring-mist focus-visible:ring-offset-2 focus-visible:ring-offset-void disabled:cursor-default"
          style={{ transformStyle: 'preserve-3d' }}
          initial={false}
          animate={
            pending && !reduced
              ? { rotateY: 0, rotateZ: [0, -2.5, 2.5, -1.5, 1.5, 0], y: -6 }
              : { rotateY: faceUp && !reduced ? 180 : 0, rotateZ: 0, y: 0 }
          }
          whileHover={disabled || reduced ? undefined : { y: -8 }}
          whileTap={disabled || reduced ? undefined : { scale: 0.97 }}
          transition={
            pending && !reduced
              ? { rotateZ: { duration: 0.6, repeat: Infinity, ease: 'easeInOut' }, y: { duration: 0.3 } }
              : {
                  duration: reduced ? 0 : 0.7,
                  ease: easeEnter,
                  // Let the picked card land first, then turn the rest over one by one.
                  delay: missed && !reduced ? 0.9 + index * 0.08 : 0,
                }
          }
        >
          {/* Face-down: wrapped present. Dim the faces, not the button: opacity on a
              preserve-3d parent flattens it and the back face never shows. */}
          <div
            className={`${faceBase} border bg-panel transition-[border-color,box-shadow,opacity] duration-300 ${
              locked && !faceUp && !pending ? 'opacity-50' : ''
            } ${
              pending
                ? 'border-mist shadow-[0_20px_50px_-24px_rgba(139,92,246,0.9)]'
                : disabled
                  ? 'border-mist/20'
                  : 'border-mist/30 group-hover:border-mist group-hover:shadow-[0_24px_60px_-28px_rgba(139,92,246,0.9)]'
            } ${reduced && faceUp ? 'opacity-0' : ''}`}
          >
            <Ribbon active={!disabled || pending} />

            <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-5">
              <span className="font-micro text-mist/70">{number}</span>
              {locked && !pending ? <Lock size={14} className="text-white/40" aria-hidden /> : null}
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
              <span
                className={`flex h-16 w-16 items-center justify-center border bg-void text-mist transition-transform duration-300 sm:h-20 sm:w-20 ${
                  disabled && !pending
                    ? 'border-mist/25'
                    : 'border-mist group-hover:-translate-y-1 group-hover:scale-110'
                }`}
              >
                {pending ? (
                  <Loader2 className="animate-spin" size={26} strokeWidth={2} />
                ) : (
                  <Gift size={28} strokeWidth={1.75} />
                )}
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-mist/15 bg-panel px-4 py-3 sm:px-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
                {pending ? 'Opening…' : locked ? 'Locked' : 'Tap to open'}
              </span>
              {!disabled ? (
                <ArrowRight
                  size={14}
                  strokeWidth={2.25}
                  className="text-mist transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden
                />
              ) : null}
            </div>
          </div>

          {/* Revealed */}
          <div
            className={`${faceBase} flex flex-col border bg-void ${
              missed ? 'border-white/15 opacity-50 grayscale' : 'border-mist'
            } ${reduced ? (faceUp ? '' : 'opacity-0') : '[transform:rotateY(180deg)]'}`}
          >
            {missed ? null : (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: 'radial-gradient(90% 60% at 50% 0%, rgba(124,58,237,0.28), transparent 70%)' }}
              />
            )}
            <div className="relative flex items-start justify-between p-4 sm:p-5">
              {missed ? (
                <span className="inline-flex items-center gap-1.5 border border-white/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                  <Lock size={11} strokeWidth={2.5} aria-hidden />
                  Locked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 border border-mist/40 bg-[#7c3aed]/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mist">
                  <Check size={11} strokeWidth={2.5} aria-hidden />
                  Opened
                </span>
              )}
              <span className={`font-micro ${missed ? 'text-white/40' : 'text-mist/70'}`}>{number}</span>
            </div>
            <div className="relative flex flex-1 flex-col items-center justify-center px-5 text-center">
              <p
                className={`font-display break-words text-lg leading-tight sm:text-2xl md:text-[1.7rem] ${
                  missed ? 'text-white/60' : 'text-ink'
                }`}
              >
                {label ?? missedLabel}
              </p>
            </div>
            <div className={`relative border-t px-4 py-3 sm:px-5 ${missed ? 'border-white/10' : 'border-mist/20'}`}>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">
                {missed ? 'Not picked' : 'Yours'}
              </span>
            </div>
          </div>
        </motion.button>
      </motion.div>

      <AnimatePresence>{celebrate ? <RevealBurst key="burst" /> : null}</AnimatePresence>
    </motion.div>
  );
}
