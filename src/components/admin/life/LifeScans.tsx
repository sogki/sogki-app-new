import { Link } from 'react-router-dom';
import type { LifeScan } from '../../../lib/lifeDashboard/types';
import AdminCard from '../AdminCard';
import AdminButton from '../AdminButton';

type LifeScansProps = {
  scans: LifeScan[];
  onChange: (scans: LifeScan[]) => void;
  expanded?: boolean;
};

const OVERVIEW_LIMIT = 3;

export default function LifeScans({ scans, onChange, expanded }: LifeScansProps) {
  const sorted = [...(scans ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const visible = expanded ? sorted : sorted.slice(0, OVERVIEW_LIMIT);
  const hiddenCount = Math.max(0, sorted.length - visible.length);

  return (
    <AdminCard id="widget-scans" title="Scans">
      <div
        className={
          expanded ? 'max-h-[70vh] space-y-2 overflow-y-auto' : 'max-h-[22rem] space-y-2 overflow-y-auto'
        }
      >
        {!sorted.length ? (
          <p className="text-xs text-white/45">
            No scans yet — capture text or barcodes from the Ei mobile Camera.
          </p>
        ) : (
          visible.map((scan) => {
            const thumb = scan.productImageUrl || scan.imageDataUrl || null;
            const preview = expanded ? scan.text : scan.text.slice(0, 120);
            return (
              <div
                key={scan.id}
                className="flex gap-3 border border-mist/25 bg-[#090812] p-2.5"
              >
                {thumb ? (
                  <div className="h-14 w-14 shrink-0 overflow-hidden border border-mist/20 bg-void">
                    <img src={thumb} alt="" className="h-full w-full object-cover" />
                  </div>
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{scan.title}</p>
                      <p className="mt-0.5 truncate text-[11px] text-white/45">
                        {new Date(scan.createdAt).toLocaleString()}
                        {scan.locationLabel ? ` · ${scan.locationLabel}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChange(scans.filter((s) => s.id !== scan.id))}
                      className="shrink-0 px-1.5 py-0.5 text-[11px] text-rose-300 hover:bg-rose-500/10"
                    >
                      Delete
                    </button>
                  </div>
                  {preview ? (
                    <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-xs leading-5 text-white/55">
                      {preview}
                      {!expanded && scan.text.length > 120 ? '…' : ''}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>
      {!expanded && sorted.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-mist/20 pt-3">
          <p className="text-[11px] text-white/45">
            {hiddenCount > 0 ? `${hiddenCount} more on the Scans page` : 'Open page for full captures'}
          </p>
          <Link to="/admin/scans">
            <AdminButton size="sm" variant="secondary">
              Open Scans
            </AdminButton>
          </Link>
        </div>
      ) : null}
    </AdminCard>
  );
}
