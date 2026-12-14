import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import type { BinderShowcase } from '../../lib/siteData';
import AdminPageLayout from './AdminPageLayout';
import AdminListRow from '../../components/admin/AdminListRow';
import AdminButton from '../../components/admin/AdminButton';
import AdminEmptyState from '../../components/admin/AdminEmptyState';

export default function AdminBinderShowcase() {
  const { toast, confirm } = useAdminToast();
  const navigate = useNavigate();
  const [showcases, setShowcases] = useState<BinderShowcase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchList = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = (await adminApi.binderShowcases()) as BinderShowcase[];
      setShowcases(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
      setShowcases([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchList();
  }, []);

  const handleDeleteShowcase = async (id: string) => {
    const ok = await confirm({
      title: 'Delete this binder showcase?',
      description: 'All images and set progress rows will be removed. This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteBinderShowcase(id);
      toast.success('Showcase deleted.');
      void fetchList();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  return (
    <AdminPageLayout
      title="Binder showcases"
      titleJp="バインダー"
      description="Manage collection page binders: photos, copy, and optional master set progress."
      loading={loading}
      error={error}
      onRetry={fetchList}
      actions={
        <AdminButton variant="primary" onClick={() => navigate('/admin/binder-showcase/new')}>
          <Plus size={16} />
          Add showcase
        </AdminButton>
      }
    >
      {!showcases.length ? (
        <AdminEmptyState
          title="No showcases yet"
          description="Add one to appear on the public /collection page."
        />
      ) : (
        <div className="space-y-2">
          {showcases.map((s) => {
            const thumb = s.binder_showcase_images?.[0]?.public_url ?? null;
            const meta = [
              `${s.binder_showcase_images?.length ?? 0} image(s)`,
              `${s.binder_showcase_sets?.length ?? 0} set row(s)`,
              `sort ${s.sort_order}`,
            ].join(' · ');
            return (
              <AdminListRow
                key={s.id}
                title={s.title || '(untitled)'}
                meta={[s.title_jp, s.description, meta].filter(Boolean).join(' — ')}
                thumbnail={thumb}
                actions={
                  <>
                    <AdminButton
                      size="sm"
                      variant="secondary"
                      onClick={() => navigate(`/admin/binder-showcase/${s.id}`)}
                    >
                      <Pencil size={14} />
                      Edit
                    </AdminButton>
                    <AdminButton
                      size="sm"
                      variant="danger"
                      onClick={() => void handleDeleteShowcase(s.id)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </AdminButton>
                  </>
                }
              />
            );
          })}
        </div>
      )}
    </AdminPageLayout>
  );
}
