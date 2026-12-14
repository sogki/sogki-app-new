import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import AdminPageLayout from './AdminPageLayout';
import AdminListRow from '../../components/admin/AdminListRow';
import AdminButton from '../../components/admin/AdminButton';
import AdminEmptyState from '../../components/admin/AdminEmptyState';

type Blog = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  preview_image_url: string | null;
  published_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export default function AdminBlogs() {
  const { toast, confirm } = useAdminToast();
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = () => {
    setLoading(true);
    setError(null);
    adminApi
      .blogs()
      .then(setBlogs)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => fetch(), []);

  const handleDelete = async (id: string) => {
    const ok = await confirm({
      title: 'Delete this blog post?',
      description: 'This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteBlog(id);
      toast.success('Blog deleted.');
      fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  return (
    <AdminPageLayout
      title="Blogs"
      titleJp="ブログ"
      description="Create and edit blog posts. Open a post to write with a live preview."
      loading={loading}
      error={error}
      onRetry={fetch}
      actions={
        <AdminButton variant="primary" onClick={() => navigate('/admin/blogs/new')}>
          <Plus size={16} />
          New Post
        </AdminButton>
      }
    >
      {!blogs.length ? (
        <AdminEmptyState title="No posts yet" description="Create your first post." />
      ) : (
        <div className="space-y-2">
          {blogs.map((b) => (
            <AdminListRow
              key={b.id}
              title={b.title}
              meta={`${b.slug} · ${new Date(b.created_at).toLocaleDateString()}`}
              thumbnail={b.preview_image_url}
              thumbnailAlt=""
              badge={
                b.published_at ? (
                  <span className="border border-mist bg-[#7c3aed] px-2 py-0.5 text-[10px] uppercase tracking-wide text-ink">
                    Published
                  </span>
                ) : (
                  <span className="border border-amber-400/40 bg-void px-2 py-0.5 text-[10px] uppercase tracking-wide text-amber-200">
                    Draft
                  </span>
                )
              }
              actions={
                <>
                  <AdminButton size="sm" variant="secondary" onClick={() => navigate(`/admin/blogs/${b.id}`)}>
                    <Pencil size={14} />
                    Edit
                  </AdminButton>
                  <a href={`/blog/${b.slug}`} target="_blank" rel="noopener noreferrer">
                    <AdminButton size="sm" variant="ghost">
                      <ExternalLink size={14} />
                      View
                    </AdminButton>
                  </a>
                  <AdminButton size="sm" variant="danger" onClick={() => void handleDelete(b.id)}>
                    <Trash2 size={14} />
                    Delete
                  </AdminButton>
                </>
              }
            />
          ))}
        </div>
      )}
    </AdminPageLayout>
  );
}
