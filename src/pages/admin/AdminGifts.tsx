import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Copy, ExternalLink, Gift } from 'lucide-react';
import { adminApi, type GiftPageSummary } from '../../lib/adminApi';
import { buildGiftLink } from '../../lib/giftHost';
import { useAdminToast } from '../../context/AdminToastContext';
import AdminPageLayout from './AdminPageLayout';
import AdminListRow from '../../components/admin/AdminListRow';
import AdminButton from '../../components/admin/AdminButton';
import AdminEmptyState from '../../components/admin/AdminEmptyState';

function formatRevealedAt(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminGifts() {
  const { toast, confirm } = useAdminToast();
  const navigate = useNavigate();
  const [pages, setPages] = useState<GiftPageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    adminApi
      .giftPages()
      .then(setPages)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load gift pages'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const copyLink = async (page: GiftPageSummary) => {
    try {
      await navigator.clipboard.writeText(buildGiftLink(page.slug, page.access_code));
      toast.success('Link copied.');
    } catch {
      toast.error('Failed to copy link.');
    }
  };

  const handleDelete = async (page: GiftPageSummary) => {
    const ok = await confirm({
      title: `Delete the gift page for ${page.recipient_name || page.slug}?`,
      description: `${page.slug} will stop working immediately and all its items are removed. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteGiftPage(page.id);
      toast.success('Gift page deleted.');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  return (
    <AdminPageLayout
      title="Gifts"
      titleJp="贈り物"
      description="Gift reveal pages. Each one lives on its own subdomain (name.sogki.dev); the recipient flips one card per cooldown."
      loading={loading}
      error={error}
      onRetry={load}
      actions={
        <AdminButton variant="primary" onClick={() => navigate('/admin/gifts/new')}>
          <Plus size={16} />
          New Gift Page
        </AdminButton>
      }
    >
      {!pages.length ? (
        <AdminEmptyState
          title="No gift pages yet"
          description="Create one, add some items, and send the link."
        />
      ) : (
        <div className="space-y-2">
          {pages.map((p) => {
            const single = p.reveal_mode === 'single';
            const done =
              p.item_count > 0 && (p.revealed_count === p.item_count || (single && p.revealed_count > 0));
            const revealedItems = p.revealed_items ?? [];
            return (
              <div key={p.id}>
                <AdminListRow
                  title={p.recipient_name || p.slug}
                  meta={`${p.slug}.sogki.dev · ${p.revealed_count}/${p.item_count} revealed · ${
                    single ? 'pick one' : `every ${Number(p.cooldown_hours)}h`
                  }`}
                  onClick={() => navigate(`/admin/gifts/${p.id}`)}
                  badge={
                    !p.is_active ? (
                      <span className="border border-amber-400/40 bg-void px-2 py-0.5 text-[10px] uppercase tracking-wide text-amber-200">
                        Inactive
                      </span>
                    ) : done ? (
                      <span className="border border-mist bg-[#7c3aed] px-2 py-0.5 text-[10px] uppercase tracking-wide text-ink">
                        {single ? 'Picked' : 'All revealed'}
                      </span>
                    ) : (
                      <span className="border border-emerald-400/40 bg-void px-2 py-0.5 text-[10px] uppercase tracking-wide text-emerald-200">
                        Live
                      </span>
                    )
                  }
                  actions={
                    <>
                      <AdminButton size="sm" variant="secondary" onClick={() => void copyLink(p)}>
                        <Copy size={14} />
                        Copy link
                      </AdminButton>
                      <AdminButton size="sm" variant="secondary" onClick={() => navigate(`/admin/gifts/${p.id}`)}>
                        <Pencil size={14} />
                        Edit
                      </AdminButton>
                      <a href={buildGiftLink(p.slug, p.access_code)} target="_blank" rel="noopener noreferrer">
                        <AdminButton size="sm" variant="ghost">
                          <ExternalLink size={14} />
                          Open
                        </AdminButton>
                      </a>
                      <AdminButton size="sm" variant="danger" onClick={() => void handleDelete(p)}>
                        <Trash2 size={14} />
                        Delete
                      </AdminButton>
                    </>
                  }
                />
                <div className="-mt-px border border-mist/30 bg-panel/60 px-3 py-2.5">
                  {revealedItems.length ? (
                    <ul className="flex flex-wrap gap-1.5" aria-label={`Revealed for ${p.recipient_name || p.slug}`}>
                      {revealedItems.map((item, i) => (
                        <li
                          key={`${item.label}-${i}`}
                          className="flex items-center gap-2 border border-mist/35 bg-void px-2 py-1 text-xs"
                          title={new Date(item.revealed_at).toLocaleString()}
                        >
                          <Gift size={12} className="shrink-0 text-mist" aria-hidden />
                          <span className="text-ink">{item.label}</span>
                          <span className="text-white/40">{formatRevealedAt(item.revealed_at)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-white/45">Nothing revealed yet.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminPageLayout>
  );
}
