import type { ReactNode } from 'react';
import { VhsTimecode } from './VhsTimecode';

type VhsFrameProps = {
  label?: string;
  children: ReactNode;
  className?: string;
  showRec?: boolean;
  progress?: number;
};

export function VhsFrame({
  label = 'SP MODE',
  children,
  className = '',
  showRec = true,
  progress,
}: VhsFrameProps) {
  return (
    <div className={`relative border border-white/15 bg-[#0b0b10]/80 ${className}`}>
      <span className="pointer-events-none absolute -left-px -top-px h-3 w-3 border-l border-t border-[#c4b5fd]/70" />
      <span className="pointer-events-none absolute -right-px -top-px h-3 w-3 border-r border-t border-[#c4b5fd]/70" />
      <span className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b border-l border-[#c4b5fd]/70" />
      <span className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b border-r border-[#c4b5fd]/70" />

      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          {showRec && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-amber-300/90">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
              REC
            </span>
          )}
          <span className="truncate font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">
            {label}
          </span>
        </div>
        <VhsTimecode className="shrink-0 text-[11px]" />
      </div>

      <div className="relative overflow-hidden">{children}</div>

      {typeof progress === 'number' && (
        <div className="h-0.5 bg-white/10">
          <div
            className="h-full bg-[#c4b5fd] transition-[width] duration-75 ease-linear"
            style={{ width: `${Math.min(Math.max(progress, 0), 1) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
