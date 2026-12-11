type VhsCycleBarProps = {
  progress: number;
  className?: string;
};

export function VhsCycleBar({ progress, className = '' }: VhsCycleBarProps) {
  return (
    <div className={`h-0.5 overflow-hidden bg-white/10 ${className}`}>
      <div
        className="h-full bg-[#c4b5fd] transition-[width] duration-75 ease-linear"
        style={{ width: `${Math.min(Math.max(progress, 0), 1) * 100}%` }}
      />
    </div>
  );
}
