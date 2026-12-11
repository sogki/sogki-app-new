export function LoadingBlock({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-start justify-center gap-3 px-5 py-24 sm:px-8">
      <div className="h-3 w-3 bg-pulse" />
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-mist/70">{label}</p>
    </div>
  );
}
