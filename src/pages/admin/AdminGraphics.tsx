import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  Upload,
  Loader2,
} from 'lucide-react';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import { resolveMediaUrl } from '../../lib/graphicsDesignPortfolio';
import AdminPageLayout from './AdminPageLayout';
import AdminListRow from '../../components/admin/AdminListRow';
import AdminButton from '../../components/admin/AdminButton';
import AdminEmptyState from '../../components/admin/AdminEmptyState';
import { AdminInput, AdminLabel, AdminTextarea } from '../../components/admin/AdminField';

type Collection = { id: string; client: string; summary: string; sort_order: number };
type Asset = {
  id: string;
  collection_id: string;
  title: string;
  category: string;
  description: string;
  tools: string[];
  media_urls: string[];
  sort_order: number;
};

function isVideo(url: string) {
  return /\.(mp4|webm)(\?|$)/i.test(url);
}

export default function AdminGraphics() {
  const { toast, confirm } = useAdminToast();
  const navigate = useNavigate();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [assetsByCollection, setAssetsByCollection] = useState<Record<string, Asset[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [uploadingCollectionId, setUploadingCollectionId] = useState<string | null>(null);
  const [editingCollection, setEditingCollection] = useState<Partial<Collection> | null>(null);
  const [savingCollection, setSavingCollection] = useState(false);

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cols, allAssets] = await Promise.all([adminApi.collections(), adminApi.assets()]);
      setCollections(cols ?? []);
      const byCol: Record<string, Asset[]> = {};
      for (const a of (allAssets ?? []) as Asset[]) {
        if (!byCol[a.collection_id]) byCol[a.collection_id] = [];
        byCol[a.collection_id].push(a);
      }
      for (const cid of Object.keys(byCol)) {
        byCol[cid].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      }
      setAssetsByCollection(byCol);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetch();
  }, []);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const uploadIntoCollection = async (collection: Collection, list: FileList | null) => {
    if (!list?.length) return;
    setUploadingCollectionId(collection.id);
    setExpanded((prev) => new Set(prev).add(collection.id));
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(list)) {
        const result = await adminApi.uploadGraphicMedia(file, collection.id);
        uploaded.push(result.path);
      }
      const firstName =
        list[0]?.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') ?? 'New work';
      const params = new URLSearchParams({
        collection: collection.id,
        title: firstName,
        urls: JSON.stringify(uploaded),
      });
      navigate(`/admin/graphics/assets/new?${params.toString()}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploadingCollectionId(null);
    }
  };

  const handleSaveCollection = async () => {
    if (!editingCollection) return;
    setSavingCollection(true);
    try {
      const data = {
        client: editingCollection.client ?? '',
        summary: editingCollection.summary ?? '',
        sort_order: editingCollection.sort_order ?? 0,
      };
      if (editingCollection.id) {
        await adminApi.updateCollection(editingCollection.id, data);
      } else {
        await adminApi.createCollection(data);
      }
      setEditingCollection(null);
      toast.success('Collection saved.');
      void fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSavingCollection(false);
    }
  };

  const handleDeleteCollection = async (id: string) => {
    const ok = await confirm({
      title: 'Delete this collection and all its assets?',
      description: 'This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteCollection(id);
      toast.success('Collection deleted.');
      void fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  const handleDeleteAsset = async (id: string) => {
    const ok = await confirm({
      title: 'Delete this asset?',
      description: 'This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteAsset(id);
      toast.success('Asset deleted.');
      void fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  return (
    <AdminPageLayout
      title="Graphics Portfolio"
      titleJp="グラフィックデザイン"
      description="Add a collection, then upload media. Open an asset to preview and edit."
      loading={loading}
      error={error}
      onRetry={fetch}
      actions={
        <AdminButton
          variant="primary"
          onClick={() => setEditingCollection({ client: '', summary: '', sort_order: collections.length })}
        >
          <Plus size={16} />
          Add Collection
        </AdminButton>
      }
    >
      {editingCollection ? (
        <div className="mb-6 max-w-xl space-y-3 border border-mist/30 bg-void p-4">
          <p className="font-display text-lg text-ink">
            {editingCollection.id ? 'Edit Collection' : 'New Collection'}
          </p>
          <div>
            <AdminLabel htmlFor="col-client">Client / name</AdminLabel>
            <AdminInput
              id="col-client"
              value={editingCollection.client ?? ''}
              onChange={(e) =>
                setEditingCollection((c) => (c ? { ...c, client: e.target.value } : c))
              }
            />
          </div>
          <div>
            <AdminLabel htmlFor="col-summary">Summary</AdminLabel>
            <AdminTextarea
              id="col-summary"
              rows={2}
              value={editingCollection.summary ?? ''}
              onChange={(e) =>
                setEditingCollection((c) => (c ? { ...c, summary: e.target.value } : c))
              }
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <AdminButton
              variant="primary"
              disabled={savingCollection || !(editingCollection.client ?? '').trim()}
              onClick={() => void handleSaveCollection()}
            >
              {savingCollection ? 'Saving…' : 'Save'}
            </AdminButton>
            <AdminButton variant="ghost" onClick={() => setEditingCollection(null)}>
              Cancel
            </AdminButton>
          </div>
        </div>
      ) : null}

      {!collections.length ? (
        <AdminEmptyState title="No collections yet" description="Add a collection to start uploading." />
      ) : (
        <div className="space-y-3">
          {collections.map((c) => {
            const assets = assetsByCollection[c.id] ?? [];
            const open = expanded.has(c.id);
            return (
              <div key={c.id} className="border border-mist/30 bg-void">
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => toggleExpand(c.id)}
                    className="flex min-w-0 flex-1 items-start gap-2 text-left"
                  >
                    {open ? (
                      <ChevronDown size={18} className="mt-1 shrink-0 text-mist" />
                    ) : (
                      <ChevronRight size={18} className="mt-1 shrink-0 text-mist" />
                    )}
                    <span className="min-w-0">
                      <span className="font-display block text-lg text-ink">{c.client}</span>
                      <span className="mt-0.5 block text-sm text-white/55">{c.summary}</span>
                      <span className="mt-1 block text-xs text-white/40">
                        {assets.length} asset{assets.length === 1 ? '' : 's'}
                      </span>
                    </span>
                  </button>
                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 border border-mist bg-[#7c3aed] px-3 py-2 text-xs font-medium text-ink">
                      {uploadingCollectionId === c.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Upload size={14} />
                      )}
                      Upload
                      <input
                        type="file"
                        accept="image/*,video/mp4,video/webm"
                        multiple
                        className="hidden"
                        disabled={uploadingCollectionId === c.id}
                        onChange={(e) => {
                          void uploadIntoCollection(c, e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <AdminButton size="sm" variant="secondary" onClick={() => setEditingCollection(c)}>
                      <Pencil size={14} />
                      Edit
                    </AdminButton>
                    <AdminButton
                      size="sm"
                      variant="danger"
                      onClick={() => void handleDeleteCollection(c.id)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </AdminButton>
                  </div>
                </div>

                {open ? (
                  <div className="space-y-2 border-t border-mist/20 p-4">
                    <label
                      className="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-mist/40 bg-[#090812] px-4 py-6 text-center text-sm text-white/60"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        void uploadIntoCollection(c, e.dataTransfer.files);
                      }}
                    >
                      {uploadingCollectionId === c.id ? (
                        <Loader2 size={18} className="animate-spin text-mist" />
                      ) : (
                        <Upload size={18} className="text-mist" />
                      )}
                      <span>
                        {uploadingCollectionId === c.id
                          ? 'Uploading…'
                          : 'Drop images or video here, or click to upload'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,video/mp4,video/webm"
                        multiple
                        className="hidden"
                        disabled={uploadingCollectionId === c.id}
                        onChange={(e) => {
                          void uploadIntoCollection(c, e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </label>

                    {!assets.length ? (
                      <p className="text-sm text-white/45">No assets yet.</p>
                    ) : (
                      assets.map((a) => {
                        const first = a.media_urls?.[0];
                        const thumb = first && !isVideo(first) ? resolveMediaUrl(first) : null;
                        return (
                          <AdminListRow
                            key={a.id}
                            title={a.title}
                            meta={`${a.category} · ${a.media_urls?.length ?? 0} file(s)`}
                            thumbnail={thumb}
                            actions={
                              <>
                                <AdminButton
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => navigate(`/admin/graphics/assets/${a.id}`)}
                                >
                                  <Pencil size={14} />
                                  Edit
                                </AdminButton>
                                <AdminButton
                                  size="sm"
                                  variant="danger"
                                  onClick={() => void handleDeleteAsset(a.id)}
                                >
                                  <Trash2 size={14} />
                                  Delete
                                </AdminButton>
                              </>
                            }
                          />
                        );
                      })
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </AdminPageLayout>
  );
}
