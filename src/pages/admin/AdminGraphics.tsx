import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import AdminPageLayout from './AdminPageLayout';
import { Plus, Pencil, Trash2, X, ChevronDown, ChevronRight, Upload, Loader2 } from 'lucide-react';

type Collection = { id: string; client: string; summary: string; sort_order: number };
type Asset = {
  id: string;
  collection_id: string;
  title: string;
  category: string;
  description: string;
  tools: string[];
  thumbnail_class_name?: string;
  media_urls: string[];
  sort_order: number;
};

export default function AdminGraphics() {
  const { toast, confirm } = useAdminToast();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [assetsByCollection, setAssetsByCollection] = useState<Record<string, Asset[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [uploadingCollectionId, setUploadingCollectionId] = useState<string | null>(null);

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
      const firstName = list[0]?.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') ?? 'New work';
      setEditingAsset({
        collection_id: collection.id,
        title: firstName,
        category: 'Design',
        description: '',
        tools: [],
        media_urls: uploaded,
        sort_order: assetsByCollection[collection.id]?.length ?? 0,
      } as Asset);
      toast.success(uploaded.length === 1 ? 'File uploaded. Add the details and save.' : `${uploaded.length} files uploaded. Add the details and save.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploadingCollectionId(null);
    }
  };

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cols, allAssets] = await Promise.all([
        adminApi.collections(),
        adminApi.assets(),
      ]);
      setCollections(cols ?? []);
      const byCol: Record<string, Asset[]> = {};
      for (const a of allAssets ?? []) {
        const cid = a.collection_id;
        if (!byCol[cid]) byCol[cid] = [];
        byCol[cid].push(a);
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

  useEffect(() => { fetch(); }, []);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSaveCollection = async (data: Partial<Collection>) => {
    setSaving(true);
    try {
      if (editingCollection?.id) {
        await adminApi.updateCollection(editingCollection.id, data);
      } else {
        await adminApi.createCollection(data);
      }
      setEditingCollection(null);
      toast.success('Collection saved.');
      fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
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
      setEditingCollection(null);
      toast.success('Collection deleted.');
      fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  const handleSaveAsset = async (data: Partial<Asset>) => {
    setSaving(true);
    try {
      if (editingAsset?.id) {
        await adminApi.updateAsset(editingAsset.id, data);
      } else {
        await adminApi.createAsset(data);
      }
      setEditingAsset(null);
      toast.success('Asset saved.');
      fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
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
      setEditingAsset(null);
      toast.success('Asset deleted.');
      fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  return (
    <AdminPageLayout
      title="Graphics Portfolio"
      titleJp="グラフィックデザイン"
      description="Add a collection, then upload images or video straight onto each asset. Files go into the graphics portfolio bucket for you."
      loading={loading}
      error={error}
      onRetry={fetch}
    >
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={() => setEditingCollection({} as Collection)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Add Collection
        </button>
      </div>
      <div className="space-y-2">
        {collections.map((c, i) => (
          <motion.div
            key={c.id}
            className="relative overflow-hidden rounded-xl border border-white/10 bg-white/5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            <span className="absolute inset-0 flex items-center justify-end pr-6 text-4xl font-light text-purple-400/10 pointer-events-none select-none" aria-hidden>コレクション</span>
            <div
              className="relative flex items-center gap-2 p-4 hover:bg-white/5 cursor-pointer group"
              onClick={() => toggleExpand(c.id)}
            >
              {expanded.has(c.id) ? (
                <ChevronDown size={18} className="text-gray-400" />
              ) : (
                <ChevronRight size={18} className="text-gray-400" />
              )}
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-white font-mono">{c.client}</h2>
                <p className="text-sm text-gray-400 mt-0.5">{c.summary}</p>
              </div>
              <div className="flex items-center gap-2">
                <label
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-purple-400/40 bg-purple-500/20 px-3 py-2 text-xs font-medium text-purple-200"
                  onClick={(event) => event.stopPropagation()}
                >
                  {uploadingCollectionId === c.id ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  Upload
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm"
                    multiple
                    className="hidden"
                    disabled={uploadingCollectionId === c.id}
                    onChange={(event) => {
                      void uploadIntoCollection(c, event.target.files);
                      event.target.value = '';
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setEditingCollection(c); }}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white"
                  aria-label={`Edit ${c.client}`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleDeleteCollection(c.id); }}
                  className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 border border-white/10 text-gray-400 hover:text-red-400"
                  aria-label={`Delete ${c.client}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <AnimatePresence>
              {expanded.has(c.id) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-white/10"
                >
                  <div className="p-4 space-y-3">
                    <label
                      className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-purple-400/40 bg-black/30 px-4 py-6 text-center text-sm text-gray-300"
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        void uploadIntoCollection(c, event.dataTransfer.files);
                      }}
                    >
                      {uploadingCollectionId === c.id ? <Loader2 size={18} className="animate-spin text-purple-300" /> : <Upload size={18} className="text-purple-300" />}
                      <span>{uploadingCollectionId === c.id ? 'Uploading…' : 'Drop images or video here, or click to upload'}</span>
                      <span className="text-xs text-gray-500">Files are stored for this collection. You only add a title and description after.</span>
                      <input
                        type="file"
                        accept="image/*,video/mp4,video/webm"
                        multiple
                        className="hidden"
                        disabled={uploadingCollectionId === c.id}
                        onChange={(event) => {
                          void uploadIntoCollection(c, event.target.files);
                          event.target.value = '';
                        }}
                      />
                    </label>
                    {(assetsByCollection[c.id] ?? []).length === 0 ? (
                      <p className="text-sm text-gray-500">No assets yet.</p>
                    ) : (
                      (assetsByCollection[c.id] ?? []).map((a) => (
                        <div
                          key={a.id}
                          className="flex items-center justify-between p-2 rounded-lg bg-black/30 group/row"
                        >
                          <span className="text-sm text-gray-300">{a.title}</span>
                          <div className="flex gap-1 opacity-0 group-hover/row:opacity-100">
                            <button
                              type="button"
                              onClick={() => setEditingAsset(a)}
                              className="p-1.5 rounded text-gray-400 hover:text-white"
                            >
                              <Pencil size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAsset(a.id)}
                              className="p-1.5 rounded text-gray-400 hover:text-red-400"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {editingCollection && (
          <CollectionModal
            collection={editingCollection}
            onClose={() => setEditingCollection(null)}
            onSave={handleSaveCollection}
            saving={saving}
            onDelete={editingCollection.id ? () => handleDeleteCollection(editingCollection.id) : undefined}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingAsset && (
          <AssetModal
            asset={editingAsset}
            collections={collections}
            onClose={() => setEditingAsset(null)}
            onSave={handleSaveAsset}
            saving={saving}
            onDelete={editingAsset.id ? () => handleDeleteAsset(editingAsset.id) : undefined}
          />
        )}
      </AnimatePresence>
    </AdminPageLayout>
  );
}

function CollectionModal({
  collection,
  onClose,
  onSave,
  saving,
  onDelete,
}: {
  collection: Partial<Collection>;
  onClose: () => void;
  onSave: (data: Partial<Collection>) => void;
  saving: boolean;
  onDelete?: () => void;
}) {
  const [client, setClient] = useState(collection.client ?? '');
  const [summary, setSummary] = useState(collection.summary ?? '');
  const [sortOrder, setSortOrder] = useState(collection.sort_order ?? 0);

  return (
    <Modal title={collection.id ? 'Edit Collection' : 'Add Collection'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ client, summary, sort_order: sortOrder });
        }}
        className="space-y-4"
      >
        <Input label="Client" value={client} onChange={setClient} required />
        <div>
          <label className="block text-sm text-gray-400 mb-1">Summary</label>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:border-purple-400/50 outline-none"
            required
          />
        </div>
        <Input label="Sort order" type="number" value={String(sortOrder)} onChange={(v) => setSortOrder(Number(v))} />
        <ModalFooter onClose={onClose} saving={saving} onDelete={onDelete} />
      </form>
    </Modal>
  );
}

function AssetModal({
  asset,
  collections,
  onClose,
  onSave,
  saving,
  onDelete,
}: {
  asset: Partial<Asset>;
  collections: Collection[];
  onClose: () => void;
  onSave: (data: Partial<Asset>) => void;
  saving: boolean;
  onDelete?: () => void;
}) {
  const { toast } = useAdminToast();
  const [collectionId, setCollectionId] = useState(asset.collection_id ?? '');
  const [title, setTitle] = useState(asset.title ?? '');
  const [category, setCategory] = useState(asset.category ?? '');
  const [description, setDescription] = useState(asset.description ?? '');
  const [tools, setTools] = useState((asset.tools ?? []).join(', '));
  const [mediaUrls, setMediaUrls] = useState<string[]>(asset.media_urls ?? []);
  const [sortOrder, setSortOrder] = useState(asset.sort_order ?? 0);
  const [uploading, setUploading] = useState(false);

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
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal title={asset.id ? 'Edit Asset' : 'Add Asset'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            collection_id: collectionId,
            title,
            category,
            description,
            tools: tools.split(',').map((t) => t.trim()).filter(Boolean),
            media_urls: mediaUrls,
            sort_order: sortOrder,
          });
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-sm text-gray-400 mb-1">Collection</label>
          <select
            value={collectionId}
            onChange={(e) => setCollectionId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:border-purple-400/50 outline-none"
            required
          >
            {collections.map((c) => (
              <option key={c.id} value={c.id} className="bg-black">{c.client}</option>
            ))}
          </select>
        </div>
        <Input label="Title" value={title} onChange={setTitle} required />
        <Input label="Category" value={category} onChange={setCategory} required />
        <div>
          <label className="block text-sm text-gray-400 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:border-purple-400/50 outline-none"
            required
          />
        </div>
        <Input label="Tools (comma-separated)" value={tools} onChange={setTools} />
        <div>
          <label className="block text-sm text-gray-400 mb-1">Media</label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 bg-white/5 px-3 py-4 text-sm text-gray-300 hover:border-purple-400/40">
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {uploading ? 'Uploading…' : 'Upload images or video'}
            <input
              type="file"
              accept="image/*,video/mp4,video/webm"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(event) => {
                void uploadFiles(event.target.files);
                event.target.value = '';
              }}
            />
          </label>
          {mediaUrls.length > 0 && (
            <ul className="mt-3 space-y-2">
              {mediaUrls.map((url) => (
                <li key={url} className="flex items-center gap-2 rounded-lg bg-black/40 px-2 py-1.5">
                  <span className="min-w-0 flex-1 truncate font-mono text-xs text-gray-300">{url.split('/').pop()}</span>
                  <button
                    type="button"
                    onClick={() => setMediaUrls((current) => current.filter((item) => item !== url))}
                    className="p-1 text-gray-400 hover:text-white"
                    aria-label="Remove file"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Input label="Sort order" type="number" value={String(sortOrder)} onChange={(v) => setSortOrder(Number(v))} />
        <ModalFooter onClose={onClose} saving={saving} onDelete={onDelete} />
      </form>
    </Modal>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/80" />
      <motion.div
        className="relative w-full max-w-lg rounded-xl border border-white/10 bg-black p-6 max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white font-mono">{title}</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = 'text',
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm text-gray-400 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-purple-400/50 outline-none"
        required={required}
      />
    </div>
  );
}

function ModalFooter({
  onClose,
  saving,
  onDelete,
}: {
  onClose: () => void;
  saving: boolean;
  onDelete?: () => void;
}) {
  return (
    <div className="flex justify-between pt-4">
      <div>
        {onDelete && (
          <button type="button" onClick={onDelete} className="px-4 py-2 rounded-lg text-red-400 hover:bg-red-500/20 border border-red-500/30 text-sm">
            Delete
          </button>
        )}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-sm">
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 text-sm font-medium disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  );
}
