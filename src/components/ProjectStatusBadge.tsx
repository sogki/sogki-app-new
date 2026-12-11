import type { ProjectStatus } from '../lib/projectTypes';
import { PROJECT_STATUS_LABELS } from '../lib/projectTypes';

const STATUS_STYLES: Record<ProjectStatus, string> = {
  live: 'border-emerald-400/40 text-emerald-300',
  closed_beta: 'border-amber-400/40 text-amber-200',
  in_development: 'border-sky-400/40 text-sky-200',
  offline: 'border-white/20 text-white/50',
  ceased: 'border-rose-400/30 text-rose-300/80',
};

type ProjectStatusBadgeProps = {
  status: ProjectStatus;
  className?: string;
};

export default function ProjectStatusBadge({ status, className = '' }: ProjectStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center border bg-[#120f1c] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${STATUS_STYLES[status]} ${className}`}
    >
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}
