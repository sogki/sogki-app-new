import { useMemo, useState } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import AdminPageLayout from './AdminPageLayout';
import AdminListRow from '../../components/admin/AdminListRow';
import AdminButton from '../../components/admin/AdminButton';
import AdminEmptyState from '../../components/admin/AdminEmptyState';
import { AdminInput, AdminLabel } from '../../components/admin/AdminField';
import { useLifeDashboardState } from '../../hooks/useLifeDashboardState';
import { useAdminToast } from '../../context/AdminToastContext';
import type { LifeScan } from '../../lib/lifeDashboard/types';

export default function AdminScansPage() {
  const { toast, confirm } = useAdminToast();
  const { payload, loading, error, load, patchPayload } = useLifeDashboardState();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const scans = payload?.scans ?? [];
  const sorted = useMemo(
    () =>
      [...scans].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [scans]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.text.toLowerCase().includes(q) ||
        (s.locationLabel ?? '').toLowerCase().includes(q)
    );
  }, [sorted, query]);

  const openScan = openId ? sorted.find((s) => s.id === openId) ?? null : null;

  const remove = async (scan: LifeScan) => {
    const ok = await confirm({
      title: 'Delete this scan?',
      description: scan.title,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    patchPayload({ scans: scans.filter((s) => s.id !== scan.id) });
    if (openId === scan.id) setOpenId(null);
    toast.success('Scan deleted.');
  };

  if (openScan) {
    return (
      <AdminPageLayout
        title={openScan.title}
        description={[
          new Date(openScan.createdAt).toLocaleString(),
          openScan.locationLabel,
        ]
          .filter(Boolean)
          .join(' · ')}
        actions={
          <div className="flex flex-wrap gap-2">
            <AdminButton variant="secondary" onClick={() => setOpenId(null)}>
              <ArrowLeft size={14} />
              Back to list
            </AdminButton>
            <AdminButton variant="danger" onClick={() => void remove(openScan)}>
              <Trash2 size={14} />
              Delete
            </AdminButton>
          </div>
        }
      >
        <div className="space-y-4">
          {(openScan.productImageUrl || openScan.imageDataUrl) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {openScan.productImageUrl ? (
                <figure className="border border-mist/30 bg-[#090812] p-2">
                  <figcaption className="font-micro mb-2 text-mist">Product</figcaption>
                  <img
                    src={openScan.productImageUrl}
                    alt="Catalog product"
                    className="max-h-80 w-full object-contain"
                  />
                </figure>
              ) : null}
              {openScan.imageDataUrl ? (
                <figure className="border border-mist/30 bg-[#090812] p-2">
                  <figcaption className="font-micro mb-2 text-mist">Your scan</figcaption>
                  <img
                    src={openScan.imageDataUrl}
                    alt="Captured scan"
                    className="max-h-80 w-full object-contain"
                  />
                </figure>
              ) : null}
            </div>
          )}
          <pre className="whitespace-pre-wrap border border-mist/30 bg-void p-4 font-sans text-sm leading-relaxed text-ink">
            {openScan.text || 'No text captured.'}
          </pre>
        </div>
      </AdminPageLayout>
    );
  }

  return (
    <AdminPageLayout
      title="Scans"
      titleJp="スキャン"
      description="Captures from Ei mobile — OCR, barcodes, and product lookups."
      loading={loading && !payload}
      error={error && !payload ? error : null}
      onRetry={load}
    >
      <div className="mb-4 max-w-md">
        <AdminLabel htmlFor="scan-search">Search</AdminLabel>
        <AdminInput
          id="scan-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Title, text, or location"
        />
      </div>

      {!filtered.length ? (
        <AdminEmptyState
          title={query ? 'No matching scans' : 'No scans yet'}
          description={
            query
              ? 'Try a different search.'
              : 'Capture text or barcodes from the Ei mobile Camera.'
          }
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((scan) => {
            const thumb = scan.productImageUrl || scan.imageDataUrl || null;
            const meta = [
              new Date(scan.createdAt).toLocaleString(),
              scan.locationLabel,
            ]
              .filter(Boolean)
              .join(' · ');
            return (
              <AdminListRow
                key={scan.id}
                title={scan.title}
                meta={meta}
                thumbnail={thumb}
                thumbnailAlt={scan.title}
                onClick={() => setOpenId(scan.id)}
                actions={
                  <AdminButton
                    size="sm"
                    variant="danger"
                    onClick={() => void remove(scan)}
                  >
                    <Trash2 size={14} />
                    Delete
                  </AdminButton>
                }
              />
            );
          })}
        </div>
      )}
    </AdminPageLayout>
  );
}
