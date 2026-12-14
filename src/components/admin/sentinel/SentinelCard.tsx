export default function SentinelCard({
  children,
  className = '',
  title,
  actions,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div
      className={`flex flex-col border border-mist/30 bg-void ${className}`}
    >
      {(title || actions) && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-mist/20 px-4 py-3">
          {title ? (
            <h2 className="font-display text-sm text-ink">{title}</h2>
          ) : (
            <span />
          )}
          {actions}
        </div>
      )}
      <div className="min-h-0 flex-1 p-4">{children}</div>
    </div>
  );
}
