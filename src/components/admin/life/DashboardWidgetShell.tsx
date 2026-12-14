import { Link } from 'react-router-dom';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Expand, ExternalLink, GripVertical, Minimize2 } from 'lucide-react';
import type { DashboardWidgetId, DashboardWidgetSpan } from '../../../lib/lifeDashboard/types';
import AdminButton from '../AdminButton';

type DashboardWidgetShellProps = {
  id: DashboardWidgetId;
  title: React.ReactNode;
  /** Kept for layout callers; width is owned by the masonry board. */
  span: DashboardWidgetSpan;
  expanded: boolean;
  onExpand: () => void;
  onCollapse: () => void;
  children: React.ReactNode;
  /** Hide chrome chrome for welcome hero */
  bare?: boolean;
  /** Optional Life detail page for deeper editing */
  detailTo?: string;
};

export default function DashboardWidgetShell({
  id,
  title,
  expanded,
  onExpand,
  onCollapse,
  children,
  bare = false,
  detailTo,
}: DashboardWidgetShellProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({
    id,
    disabled: expanded,
  });

  const style: React.CSSProperties = {
    transform: isDragging ? CSS.Transform.toString(transform) : undefined,
    transition: isDragging ? transition : undefined,
    zIndex: isDragging ? 20 : isOver ? 15 : undefined,
    opacity: isDragging ? 0.35 : 1,
  };

  if (expanded) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-void/85 p-3 sm:p-6">
        <div className="mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden border border-mist/35 bg-panel">
          <div className="flex items-center justify-between gap-3 border-b border-mist/25 px-4 py-3">
            <h2 className="font-display text-lg text-ink">{title}</h2>
            <div className="flex flex-wrap items-center gap-2">
              {detailTo ? (
                <Link to={detailTo}>
                  <AdminButton size="sm" variant="secondary">
                    <ExternalLink size={14} />
                    Open page
                  </AdminButton>
                </Link>
              ) : null}
              <AdminButton size="sm" variant="ghost" onClick={onCollapse}>
                <Minimize2 size={14} />
                Close
              </AdminButton>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-6">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative w-full ${isDragging ? 'cursor-grabbing' : ''}`}
      data-widget={id}
      data-drop-target={isOver && !isDragging ? 'true' : undefined}
    >
      {isOver && !isDragging ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute -top-1.5 left-0 right-0 z-20 h-1 bg-pulse shadow-[0_0_12px_rgba(139,92,246,0.85)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 border-2 border-pulse bg-[#7c3aed]/10"
          />
          <div className="pointer-events-none absolute left-3 top-3 z-20 border border-pulse bg-void px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mist">
            Drop here
          </div>
        </>
      ) : null}

      {isDragging ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 border border-dashed border-mist/50 bg-void/40"
        />
      ) : null}

      {bare ? (
        <div className="relative">
          <button
            type="button"
            className="absolute right-3 top-3 z-10 border border-mist/35 bg-void p-1.5 text-mist hover:text-ink"
            aria-label={`Drag ${id}`}
            {...attributes}
            {...listeners}
          >
            <GripVertical size={14} />
          </button>
          {children}
        </div>
      ) : (
        <div className="relative">
          <div className="pointer-events-none absolute right-3 top-3 z-10 flex gap-1">
            {detailTo ? (
              <Link
                to={detailTo}
                className="pointer-events-auto border border-mist/35 bg-void p-1.5 text-mist hover:text-ink"
                aria-label={`Open ${id} page`}
              >
                <ExternalLink size={14} />
              </Link>
            ) : null}
            <button
              type="button"
              className="pointer-events-auto border border-mist/35 bg-void p-1.5 text-mist hover:text-ink"
              aria-label={`Expand ${id}`}
              onClick={onExpand}
            >
              <Expand size={14} />
            </button>
            <button
              type="button"
              className="pointer-events-auto cursor-grab border border-mist/35 bg-void p-1.5 text-mist hover:text-ink active:cursor-grabbing"
              aria-label={`Drag ${id}`}
              {...attributes}
              {...listeners}
            >
              <GripVertical size={14} />
            </button>
          </div>
          {children}
        </div>
      )}
    </div>
  );
}
