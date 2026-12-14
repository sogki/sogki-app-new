import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Trash2, Upload, X } from 'lucide-react';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import { resolveMediaUrl } from '../../lib/graphicsDesignPortfolio';
import AdminPageLayout from './AdminPageLayout';
import AdminButton from '../../components/admin/AdminButton';
import {
  AdminInput,
  AdminLabel,
  AdminSelect,
  AdminTextarea,
} from '../../components/admin/AdminField';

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

export default function AdminGraphicsAssetPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { toast, confirm } = useAdminToast();

  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [assetId, setAssetId] = useState<string | undefined>(isNew ? undefined : id);
  const [collectionId, setCollectionId] = useState(searchParams.get('collection') ?? '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Design');
  const [description, setDescription] = useState('');
  const [tools, setTools] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const cols = (await adminApi.collections()) as Collection[];
        if (cancelled) return;
        setCollections(cols ?? []);
        if (!collectionId && cols?.[0]?.id) setCollectionId(cols[0].id);

        if (!isNew && id) {
          const assets = (await adminApi.assets()) as Asset[];
          const found = assets.find((a) => a.id === id);
          if (!found) {
            setError('Asset not found');
            return;
          }
          setAssetId(found.id);
          setCollectionId(found.collection_id);
          setTitle(found.title);
          setCategory(found.category);
          setDescription(found.description);
          setTools((found.tools ?? []).join(', '));
          setMediaUrls(found.media_urls ?? []);
          setSortOrder(found.sort_order ?? 0);
        } else {
          const presetUrls = searchParams.get('urls');
          if (presetUrls) {
            try {
              const parsed = JSON.parse(presetUrls);
              if (Array.isArray(parsed)) setMediaUrls(parsed);
            } catch {
              /* ignore */
            }
          }
          const presetTitle = searchParams.get('title');
          if (presetTitle) setTitle(presetTitle);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, isNew]); // eslint-disable-line react-hooks/exhaustive-deps

  const uploadFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setUploading(true);
    try {
      const folder = collectionId || 'uncategorized';
      const uploaded: string[] = [];
      for (const file of Array.from(list)) {
        const result = await adminApi.uploadGraphicMedia(file, folder);
        uploaded.push(result.path);
      }
      setMediaUrls((current) => [...current, ...uploaded]);
      toast.success(uploaded.length === 1 ? 'File uploaded.' : `${uploaded.length} files uploaded.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = {
        collection_id: collectionId,
        title,
        category,
        description,
        tools: tools
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        media_urls: mediaUrls,
        sort_order: sortOrder,
      };
      if (assetId) {
        await adminApi.updateAsset(assetId, data);
      } else {
        await adminApi.createAsset(data);
      }
      toast.success('Asset saved.');
      navigate('/admin/graphics');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!assetId) return;
    const ok = await confirm({
      title: 'Delete this asset?',
      description: 'This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteAsset(assetId);
      toast.success('Asset deleted.');
      navigate('/admin/graphics');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  return (
    <AdminPageLayout
      title={assetId ? 'Edit Asset' : 'Add Asset'}
      titleJp="グラフィック"
      description="Preview media, edit details, then save."
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/graphics">
            <AdminButton variant="secondary">
              <ArrowLeft size={14} />
              Back
            </AdminButton>
          </Link>
          {assetId ? (
            <AdminButton variant="danger" onClick={() => void handleDelete()}>
              <Trash2 size={14} />
              Delete
            </AdminButton>
          ) : null}
          <AdminButton
            variant="primary"
            disabled={saving || !title.trim() || !collectionId}
            onClick={() => void handleSave()}
          >
            {saving ? 'Saving…' : 'Save'}
          </AdminButton>
        </div>
      }
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <div>
          <AdminLabel htmlFor="asset-collection">Collection</AdminLabel>
          <AdminSelect
            id="asset-collection"
            value={collectionId}
            onChange={(e) => setCollectionId(e.target.value)}
            required
          >
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.client}
              </option>
            ))}
          </AdminSelect>
        </div>
        <div>
          <AdminLabel htmlFor="asset-title">Title</AdminLabel>
          <AdminInput id="asset-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <AdminLabel htmlFor="asset-category">Category</AdminLabel>
          <AdminInput
            id="asset-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />
        </div>
        <div>
          <AdminLabel htmlFor="asset-description">Description</AdminLabel>
          <AdminTextarea
            id="asset-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            required
          />
        </div>
        <div>
          <AdminLabel htmlFor="asset-tools">Tools (comma-separated)</AdminLabel>
          <AdminInput id="asset-tools" value={tools} onChange={(e) => setTools(e.target.value)} />
        </div>
        <div>
          <AdminLabel htmlFor="asset-sort">Sort order</AdminLabel>
          <AdminInput
            id="asset-sort"
            type="number"
            value={String(sortOrder)}
            onChange={(e) => setSortOrder(Number(e.target.value))}
          />
        </div>

        <div>
          <AdminLabel>Media</AdminLabel>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-mist/40 bg-void px-4 py-8 text-center text-sm text-white/65 hover:border-mist">
            {uploading ? <Loader2 size={18} className="animate-spin text-mist" /> : <Upload size={18} className="text-mist" />}
            {uploading ? 'Uploading…' : 'Upload images or video'}
            <input
              type="file"
              accept="image/*,video/mp4,video/webm"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                void uploadFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </label>

          {mediaUrls.length > 0 ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {mediaUrls.map((url) => {
                const resolved = resolveMediaUrl(url);
                return (
                  <li key={url} className="border border-mist/30 bg-[#090812]">
                    <div className="relative aspect-video">
                      {isVideo(resolved) ? (
                        <video src={resolved} className="h-full w-full object-contain" controls />
                      ) : (
                        <img src={resolved} alt="" className="h-full w-full object-contain" />
                      )}
                      <button
                        type="button"
                        onClick={() => setMediaUrls((current) => current.filter((item) => item !== url))}
                        className="absolute right-2 top-2 border border-mist/40 bg-void p-1.5 text-mist hover:text-ink"
                        aria-label="Remove file"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <p className="truncate px-2 py-1.5 font-mono text-[10px] text-white/45">
                      {url.split('/').pop()}
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-white/45">No media yet.</p>
          )}
        </div>
      </div>
    </AdminPageLayout>
  );
}
