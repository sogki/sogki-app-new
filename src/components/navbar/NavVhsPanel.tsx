import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

type NavVhsPanelProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

/** Solid tape panel for nav menus — no blur, no translucent glass. */
export function NavVhsPanel({ label, children, className = '' }: NavVhsPanelProps) {
  return (
    <motion.div
      className={`absolute right-0 top-full z-50 mt-1 w-[18.5rem] max-w-[calc(100vw-1.5rem)] border border-white/20 bg-[#07070b] ${className}`}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.12 }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/15 px-3 py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c4b5fd]">
          {label}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
          SEL
        </span>
      </div>
      {children}
    </motion.div>
  );
}
