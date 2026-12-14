type AdminListRowProps = {
  title: string;
  meta?: string;
  thumbnail?: string | null;
  thumbnailAlt?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  onClick?: () => void;
  className?: string;
};

/** Shared list row: optional thumb, title, meta, always-visible actions. */
export default function AdminListRow({
  title,
  meta,
  thumbnail,
  thumbnailAlt = '',
  badge,
  actions,
  onClick,
  className = '',
}: AdminListRowProps) {
  const body = (
    <>
      {thumbnail ? (
        <div className="h-16 w-full shrink-0 overflow-hidden border border-mist/20 bg-[#090812] sm:h-14 sm:w-14">
          <img src={thumbnail} alt={thumbnailAlt} className="h-full w-full object-cover" />
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-base text-ink sm:text-lg">{title}</h2>
          {badge}
        </div>
        {meta ? <p className="mt-1 truncate text-sm text-white/55">{meta}</p> : null}
      </div>
      {actions ? (
        <div
          className="flex flex-wrap items-center gap-2 sm:shrink-0"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {actions}
        </div>
      ) : null}
    </>
  );

  const rowClass = `flex w-full flex-col gap-3 border border-mist/30 bg-void p-3 text-left transition-colors hover:bg-panel sm:flex-row sm:items-center ${className}`;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={rowClass}>
        {body}
      </button>
    );
  }

  return <div className={rowClass}>{body}</div>;
}
