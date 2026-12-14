import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2, Upload, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import AdminPageLayout from './AdminPageLayout';
import AdminButton from '../../components/admin/AdminButton';
import { AdminCheckbox, AdminInput, AdminLabel } from '../../components/admin/AdminField';
import { BlogEditor } from '../../components/blog/BlogEditor';

type Blog = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  preview_image_url: string | null;
  published_at: string | null;
};

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function AdminBlogEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { toast, confirm } = useAdminToast();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploadingPreview, setUploadingPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blogId, setBlogId] = useState<string | undefined>(isNew ? undefined : id);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [publish, setPublish] = useState(false);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (isNew) return;
    setLoading(true);
    adminApi
      .blogs()
      .then((list) => {
        const found = (list as Blog[]).find((b) => b.id === id);
        if (!found) {
          setError('Post not found');
          return;
        }
        setBlogId(found.id);
        setTitle(found.title);
        setSlug(found.slug);
        setExcerpt(found.excerpt ?? '');
        setContent(found.content);
        setPreviewImageUrl(found.preview_image_url ?? '');
        setPublish(Boolean(found.published_at));
        setPublishedAt(found.published_at);
        setSlugTouched(true);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  useEffect(() => {
    if (!slugTouched && title) setSlug(slugify(title));
  }, [title, slugTouched]);

  const uploadPreview = async (file: File | null) => {
    if (!file) return;
    setUploadingPreview(true);
    try {
      const url = await adminApi.uploadBlogImage(file, blogId);
      setPreviewImageUrl(url);
      toast.success('Preview image uploaded.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploadingPreview(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = {
        title,
        slug: slug || slugify(title),
        excerpt: excerpt || null,
        content,
        preview_image_url: previewImageUrl || null,
        published_at: publish ? publishedAt ?? new Date().toISOString() : null,
      };
      if (isNew || !blogId) {
        const created = (await adminApi.createBlog(data)) as Blog | null;
        toast.success('Blog saved.');
        if (created && typeof created === 'object' && 'id' in created && created.id) {
          navigate(`/admin/blogs/${created.id}`, { replace: true });
        } else {
          navigate('/admin/blogs');
        }
      } else {
        await adminApi.updateBlog(blogId, data);
        toast.success('Blog saved.');
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!blogId) return;
    const ok = await confirm({
      title: 'Delete this blog post?',
      description: 'This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteBlog(blogId);
      toast.success('Blog deleted.');
      navigate('/admin/blogs');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  return (
    <AdminPageLayout
      title={isNew ? 'New Post' : 'Edit Post'}
      titleJp="ブログ"
      description="Write on the left. Preview updates live on wide screens."
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/blogs">
            <AdminButton variant="secondary">
              <ArrowLeft size={14} />
              Back
            </AdminButton>
          </Link>
          {blogId ? (
            <AdminButton variant="danger" onClick={() => void handleDelete()}>
              <Trash2 size={14} />
              Delete
            </AdminButton>
          ) : null}
          <AdminButton variant="primary" disabled={saving || !title.trim()} onClick={() => void handleSave()}>
            {saving ? 'Saving…' : 'Save'}
          </AdminButton>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <AdminLabel htmlFor="blog-title">Title</AdminLabel>
            <AdminInput
              id="blog-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <AdminLabel htmlFor="blog-slug">Slug (URL)</AdminLabel>
            <AdminInput
              id="blog-slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="auto-generated"
            />
          </div>
        </div>

        <div>
          <AdminLabel htmlFor="blog-excerpt">Excerpt</AdminLabel>
          <AdminInput
            id="blog-excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Short summary for the list"
          />
        </div>

        <div>
          <AdminLabel>Preview image</AdminLabel>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <label className="inline-flex cursor-pointer items-center gap-2 border border-mist/40 bg-void px-3 py-2 text-sm text-ink hover:border-mist">
              {uploadingPreview ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {uploadingPreview ? 'Uploading…' : 'Upload image'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                className="hidden"
                disabled={uploadingPreview}
                onChange={(e) => {
                  void uploadPreview(e.target.files?.[0] ?? null);
                  e.target.value = '';
                }}
              />
            </label>
            <div className="min-w-0 flex-1">
              <AdminInput
                value={previewImageUrl}
                onChange={(e) => setPreviewImageUrl(e.target.value)}
                placeholder="Or paste an image URL"
              />
            </div>
          </div>
          {previewImageUrl ? (
            <div className="mt-3 max-w-md overflow-hidden border border-mist/30 bg-[#090812]">
              <img src={previewImageUrl} alt="" className="aspect-[16/10] w-full object-cover" />
            </div>
          ) : null}
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <div>
            <AdminLabel>Content</AdminLabel>
            <BlogEditor
              value={content}
              onChange={setContent}
              blogId={blogId}
              hidePreviewToggle
              placeholder="Write your post. Use the toolbar to insert images."
            />
          </div>
          <div className="hidden xl:block">
            <AdminLabel>Preview</AdminLabel>
            <div className="min-h-[400px] border border-mist/30 bg-void p-4">
              {content ? (
                <div className="prose prose-invert prose-sm blog-content max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                </div>
              ) : (
                <p className="text-sm text-white/45">Nothing to preview yet.</p>
              )}
            </div>
          </div>
        </div>

        <AdminCheckbox
          label="Publish now"
          checked={publish}
          onChange={(e) => setPublish(e.target.checked)}
        />
      </div>
    </AdminPageLayout>
  );
}
