import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImageIcon, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import type { BinderShowcase, BinderShowcaseImage, BinderShowcaseSet } from '../../lib/siteData';
import AdminPageLayout from './AdminPageLayout';
import AdminButton from '../../components/admin/AdminButton';
import { AdminInput, AdminLabel, AdminTextarea } from '../../components/admin/AdminField';

export default function AdminBinderEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { toast, confirm } = useAdminToast();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showcaseId, setShowcaseId] = useState<string | undefined>(isNew ? undefined : id);
  const [title, setTitle] = useState('');
  const [titleJp, setTitleJp] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [images, setImages] = useState<BinderShowcaseImage[]>([]);
  const [sets, setSets] = useState<BinderShowcaseSet[]>([]);

  const load = async (selectId: string) => {
    const list = (await adminApi.binderShowcases()) as BinderShowcase[];
    const found = list.find((x) => x.id === selectId);
    if (!found) {
      setError('Showcase not found');
      return;
    }
    setShowcaseId(found.id);
    setTitle(found.title ?? '');
    setTitleJp(found.title_jp ?? '');
    setDescription(found.description ?? '');
    setSortOrder(found.sort_order ?? 0);
    setImages(found.binder_showcase_images ?? []);
    setSets(found.binder_showcase_sets ?? []);
  };

  useEffect(() => {
    if (isNew) return;
    setLoading(true);
    load(id as string)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const saveMeta = async () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }
    setSaving(true);
    try {
      if (!showcaseId) {
        const created = (await adminApi.createBinderShowcase({
          title: title.trim(),
          title_jp: titleJp.trim() || null,
          description: description.trim() || null,
          sort_order: sortOrder,
        })) as { id: string };
        toast.success('Showcase created.');
        navigate(`/admin/binder-showcase/${created.id}`, { replace: true });
      } else {
        await adminApi.updateBinderShowcase(showcaseId, {
          title: title.trim(),
          title_jp: titleJp.trim() || null,
          description: description.trim() || null,
          sort_order: sortOrder,
        });
        await load(showcaseId);
        toast.success('Showcase saved.');
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const onPickImages = async (files: FileList | null) => {
    if (!files?.length || !showcaseId) return;
    setUploading(true);
    try {
      let nextOrder = images.reduce((m, img) => Math.max(m, img.sort_order ?? 0), -1) + 1;
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        const { url, path } = await adminApi.uploadBinderShowcaseImage(file);
        await adminApi.createBinderShowcaseImage({
          showcase_id: showcaseId,
          public_url: url,
          storage_path: path,
          sort_order: nextOrder++,
        });
      }
      await load(showcaseId);
      toast.success('Images uploaded.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async (img: BinderShowcaseImage) => {
    if (!showcaseId) return;
    const ok = await confirm({
      title: 'Remove this image from the showcase?',
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteBinderShowcaseImage(img.id);
      await load(showcaseId);
      toast.success('Image removed.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const patchImageOrder = async (img: BinderShowcaseImage, sort_order: number) => {
    if (!showcaseId) return;
    try {
      await adminApi.updateBinderShowcaseImage(img.id, { sort_order });
      await load(showcaseId);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Update failed');
    }
  };

  const addSetRow = async () => {
    if (!showcaseId) return;
    setSaving(true);
    try {
      const nextOrder = sets.reduce((m, s) => Math.max(m, s.sort_order ?? 0), -1) + 1;
      await adminApi.createBinderShowcaseSet({
        showcase_id: showcaseId,
        name: 'Set name',
        name_jp: '',
        description: null,
        completed: 0,
        total: 1,
        sort_order: nextOrder,
      });
      await load(showcaseId);
      toast.success('Set row added.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to add set');
    } finally {
      setSaving(false);
    }
  };

  const saveSet = async (row: BinderShowcaseSet, data: Partial<BinderShowcaseSet>) => {
    if (!showcaseId) return;
    try {
      await adminApi.updateBinderShowcaseSet(row.id, data);
      await load(showcaseId);
      toast.success('Set row saved.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    }
  };

  const removeSet = async (row: BinderShowcaseSet) => {
    if (!showcaseId) return;
    const ok = await confirm({
      title: 'Remove this master set row?',
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteBinderShowcaseSet(row.id);
      await load(showcaseId);
      toast.success('Set row removed.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const handleDelete = async () => {
    if (!showcaseId) return;
    const ok = await confirm({
      title: 'Delete this binder showcase?',
      description: 'All images and set progress rows will be removed. This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteBinderShowcase(showcaseId);
      toast.success('Showcase deleted.');
      navigate('/admin/binder-showcase');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  return (
    <AdminPageLayout
      title={showcaseId ? 'Edit binder showcase' : 'New binder showcase'}
      titleJp="バインダー"
      description="Photos, copy, and optional master set progress for the collection page."
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/binder-showcase">
            <AdminButton variant="secondary">
              <ArrowLeft size={14} />
              Back
            </AdminButton>
          </Link>
          {showcaseId ? (
            <AdminButton variant="danger" onClick={() => void handleDelete()}>
              <Trash2 size={14} />
              Delete
            </AdminButton>
          ) : null}
        </div>
      }
    >
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="space-y-3">
          <div>
            <AdminLabel htmlFor="binder-title">Title</AdminLabel>
            <AdminInput id="binder-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <AdminLabel htmlFor="binder-title-jp">Title (JP)</AdminLabel>
            <AdminInput
              id="binder-title-jp"
              value={titleJp}
              onChange={(e) => setTitleJp(e.target.value)}
            />
          </div>
          <div>
            <AdminLabel htmlFor="binder-desc">Short description</AdminLabel>
            <AdminTextarea
              id="binder-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional — appears under the title on the public page"
            />
          </div>
          <div>
            <AdminLabel htmlFor="binder-sort">Sort order</AdminLabel>
            <AdminInput
              id="binder-sort"
              type="number"
              className="w-28"
              value={String(sortOrder)}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
          <AdminButton variant="primary" disabled={saving} onClick={() => void saveMeta()}>
            {saving ? 'Saving…' : showcaseId ? 'Save title & description' : 'Create showcase'}
          </AdminButton>
        </div>

        {showcaseId ? (
          <>
            <div className="space-y-3 border-t border-mist/25 pt-6">
              <h3 className="font-display flex items-center gap-2 text-lg text-ink">
                <ImageIcon size={18} className="text-mist" />
                Images (carousel)
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-2 border border-mist/40 bg-void px-4 py-2 text-sm text-ink hover:border-mist">
                <Upload size={16} />
                {uploading ? 'Uploading…' : 'Upload images'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    void onPickImages(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
              <p className="text-xs text-white/45">
                Multiple images enable carousel, dots, and arrows on the site.
              </p>
              <ul className="space-y-3">
                {images.map((img) => (
                  <li
                    key={img.id}
                    className="flex flex-col gap-3 border border-mist/30 bg-void p-3 sm:flex-row sm:items-center"
                  >
                    <img
                      src={img.public_url}
                      alt=""
                      className="h-20 w-20 border border-mist/20 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-xs text-white/45">{img.public_url}</p>
                      <div className="mt-2 max-w-[8rem]">
                        <AdminLabel htmlFor={`img-order-${img.id}`}>Order</AdminLabel>
                        <AdminInput
                          id={`img-order-${img.id}`}
                          type="number"
                          defaultValue={img.sort_order}
                          onBlur={(e) => void patchImageOrder(img, Number(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                    <AdminButton size="sm" variant="danger" onClick={() => void removeImage(img)}>
                      <Trash2 size={14} />
                      Remove
                    </AdminButton>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 border-t border-mist/25 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg text-ink">Master set progress</h3>
                <AdminButton size="sm" variant="secondary" disabled={saving} onClick={() => void addSetRow()}>
                  + Add row
                </AdminButton>
              </div>
              <p className="text-xs text-white/45">
                Each row shows Completed ÷ Total. Leave empty to hide this block on the site.
              </p>
              {sets.map((row) => (
                <SetRowForm key={row.id} row={row} onSave={saveSet} onDelete={removeSet} />
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-white/55">
            Create the showcase first, then upload images and set rows.
          </p>
        )}
      </div>
    </AdminPageLayout>
  );
}

function SetRowForm({
  row,
  onSave,
  onDelete,
}: {
  row: BinderShowcaseSet;
  onSave: (row: BinderShowcaseSet, data: Partial<BinderShowcaseSet>) => void;
  onDelete: (row: BinderShowcaseSet) => void;
}) {
  const [name, setName] = useState(row.name);
  const [nameJp, setNameJp] = useState(row.name_jp ?? '');
  const [setDescription, setSetDescription] = useState(row.description ?? '');
  const [completed, setCompleted] = useState(String(row.completed));
  const [total, setTotal] = useState(String(row.total));
  const [sortOrder, setSortOrder] = useState(String(row.sort_order));

  useEffect(() => {
    setName(row.name);
    setNameJp(row.name_jp ?? '');
    setSetDescription(row.description ?? '');
    setCompleted(String(row.completed));
    setTotal(String(row.total));
    setSortOrder(String(row.sort_order));
  }, [row]);

  return (
    <div className="space-y-3 border border-mist/30 bg-void p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <AdminLabel>Set name</AdminLabel>
          <AdminInput value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <AdminLabel>Set name (JP)</AdminLabel>
          <AdminInput value={nameJp} onChange={(e) => setNameJp(e.target.value)} />
        </div>
      </div>
      <div>
        <AdminLabel>Short description (optional)</AdminLabel>
        <AdminTextarea
          rows={2}
          value={setDescription}
          onChange={(e) => setSetDescription(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div>
          <AdminLabel>Completed</AdminLabel>
          <AdminInput type="number" value={completed} onChange={(e) => setCompleted(e.target.value)} />
        </div>
        <div>
          <AdminLabel>Total</AdminLabel>
          <AdminInput type="number" value={total} onChange={(e) => setTotal(e.target.value)} />
        </div>
        <div>
          <AdminLabel>Order</AdminLabel>
          <AdminInput type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <AdminButton size="sm" variant="danger" onClick={() => onDelete(row)}>
          Remove
        </AdminButton>
        <AdminButton
          size="sm"
          variant="primary"
          onClick={() =>
            onSave(row, {
              name: name.trim() || 'Set',
              name_jp: nameJp.trim() || null,
              description: setDescription.trim() || null,
              completed: Math.max(0, parseInt(completed, 10) || 0),
              total: Math.max(1, parseInt(total, 10) || 1),
              sort_order: parseInt(sortOrder, 10) || 0,
            })
          }
        >
          Save row
        </AdminButton>
      </div>
    </div>
  );
}
