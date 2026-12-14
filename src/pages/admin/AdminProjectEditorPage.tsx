import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import AdminPageLayout from './AdminPageLayout';
import AdminButton from '../../components/admin/AdminButton';
import {
  AdminCheckbox,
  AdminInput,
  AdminLabel,
  AdminSelect,
  AdminTextarea,
} from '../../components/admin/AdminField';

type Project = {
  id: string;
  title: string;
  title_jp?: string;
  description: string;
  technologies: string[];
  github?: string;
  demo?: string;
  featured: boolean;
  color?: string;
  sort_order: number;
};

const COLOR_OPTIONS = [
  'from-green-500 to-emerald-500',
  'from-indigo-500 to-blue-500',
  'from-purple-500 to-indigo-500',
  'from-yellow-500 to-orange-500',
  'from-cyan-500 to-teal-500',
];

export default function AdminProjectEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { toast, confirm } = useAdminToast();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | undefined>(isNew ? undefined : id);
  const [title, setTitle] = useState('');
  const [titleJp, setTitleJp] = useState('');
  const [description, setDescription] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [github, setGithub] = useState('');
  const [demo, setDemo] = useState('');
  const [featured, setFeatured] = useState(false);
  const [color, setColor] = useState('from-purple-500 to-indigo-500');
  const [sortOrder, setSortOrder] = useState(0);

  useEffect(() => {
    if (isNew) return;
    setLoading(true);
    adminApi
      .projects()
      .then((list) => {
        const found = (list as Project[]).find((p) => p.id === id);
        if (!found) {
          setError('Project not found');
          return;
        }
        setProjectId(found.id);
        setTitle(found.title);
        setTitleJp(found.title_jp ?? '');
        setDescription(found.description);
        setTechnologies((found.technologies ?? []).join(', '));
        setGithub(found.github ?? '');
        setDemo(found.demo ?? '');
        setFeatured(found.featured);
        setColor(found.color ?? 'from-purple-500 to-indigo-500');
        setSortOrder(found.sort_order ?? 0);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = {
        title,
        title_jp: titleJp || undefined,
        description,
        technologies: technologies
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        github: github || undefined,
        demo: demo || undefined,
        featured,
        color,
        sort_order: sortOrder,
      };
      if (projectId) await adminApi.updateProject(projectId, data);
      else await adminApi.createProject(data);
      toast.success('Project saved.');
      navigate('/admin/projects');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!projectId) return;
    const ok = await confirm({
      title: 'Delete this project?',
      description: 'This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteProject(projectId);
      toast.success('Project deleted.');
      navigate('/admin/projects');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  return (
    <AdminPageLayout
      title={projectId ? 'Edit Project' : 'Add Project'}
      titleJp="プロジェクト"
      description="Update the public projects list entry."
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/projects">
            <AdminButton variant="secondary">
              <ArrowLeft size={14} />
              Back
            </AdminButton>
          </Link>
          {projectId ? (
            <AdminButton variant="danger" onClick={() => void handleDelete()}>
              <Trash2 size={14} />
              Delete
            </AdminButton>
          ) : null}
          <AdminButton
            variant="primary"
            disabled={saving || !title.trim() || !description.trim()}
            onClick={() => void handleSave()}
          >
            {saving ? 'Saving…' : 'Save'}
          </AdminButton>
        </div>
      }
    >
      <div className="mx-auto max-w-2xl space-y-4">
        <div>
          <AdminLabel htmlFor="proj-title">Title</AdminLabel>
          <AdminInput id="proj-title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <AdminLabel htmlFor="proj-title-jp">Title (Japanese)</AdminLabel>
          <AdminInput
            id="proj-title-jp"
            value={titleJp}
            onChange={(e) => setTitleJp(e.target.value)}
          />
        </div>
        <div>
          <AdminLabel htmlFor="proj-desc">Description</AdminLabel>
          <AdminTextarea
            id="proj-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <AdminLabel htmlFor="proj-tech">Technologies (comma-separated)</AdminLabel>
          <AdminInput
            id="proj-tech"
            value={technologies}
            onChange={(e) => setTechnologies(e.target.value)}
            placeholder="Next.js, React, TypeScript"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <AdminLabel htmlFor="proj-github">GitHub URL</AdminLabel>
            <AdminInput
              id="proj-github"
              type="url"
              value={github}
              onChange={(e) => setGithub(e.target.value)}
            />
          </div>
          <div>
            <AdminLabel htmlFor="proj-demo">Demo URL</AdminLabel>
            <AdminInput
              id="proj-demo"
              type="url"
              value={demo}
              onChange={(e) => setDemo(e.target.value)}
            />
          </div>
        </div>
        <div>
          <AdminLabel htmlFor="proj-color">Color gradient</AdminLabel>
          <AdminSelect id="proj-color" value={color} onChange={(e) => setColor(e.target.value)}>
            {COLOR_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </AdminSelect>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <AdminCheckbox
            label="Featured"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
          <div>
            <AdminLabel htmlFor="proj-sort">Sort order</AdminLabel>
            <AdminInput
              id="proj-sort"
              type="number"
              className="w-24"
              value={String(sortOrder)}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
        </div>
      </div>
    </AdminPageLayout>
  );
}
