import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink, Plus, Pencil, Trash2 } from 'lucide-react';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import AdminPageLayout from './AdminPageLayout';
import { SiteContentField } from './SiteContentField';
import { AdminSectionCard } from './AdminSectionCard';
import AdminListRow from '../../components/admin/AdminListRow';
import AdminButton from '../../components/admin/AdminButton';
import AdminEmptyState from '../../components/admin/AdminEmptyState';

const PROJECTS_HEADER_GROUPS: { label: string; keys: string[] }[] = [
  { label: 'Section Headings', keys: ['projects.section_title', 'projects.section_title_jp'] },
  { label: 'Description', keys: ['projects.section_description'] },
  { label: 'More Projects', keys: ['projects.more_title'] },
];

type SiteContentItem = {
  id: string;
  key: string;
  value: unknown;
  content_type: string;
  label: string | null;
  sort_order: number;
};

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

export default function AdminProjects() {
  const { toast, confirm } = useAdminToast();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [sectionContent, setSectionContent] = useState<SiteContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contentSaving, setContentSaving] = useState<string | null>(null);

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const [proj, content] = await Promise.all([
        adminApi.projects(),
        adminApi.siteContent('projects'),
      ]);
      setProjects(proj);
      setSectionContent(content ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetch();
  }, []);

  const handleContentSave = async (key: string, value: unknown) => {
    setContentSaving(key);
    try {
      await adminApi.updateSiteContent(key, value);
      toast.success('Content saved.');
      void fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setContentSaving(null);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({
      title: 'Delete this project?',
      description: 'This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteProject(id);
      toast.success('Project deleted.');
      void fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  const contentByKey = Object.fromEntries(sectionContent.map((i) => [i.key, i]));

  return (
    <AdminPageLayout
      title="Projects"
      titleJp="プロジェクト"
      description="Manage the projects section header and project list."
      loading={loading}
      error={error}
      onRetry={fetch}
      actions={
        <AdminButton variant="primary" onClick={() => navigate('/admin/projects/new')}>
          <Plus size={16} />
          Add Project
        </AdminButton>
      }
    >
      {sectionContent.length > 0 && (
        <div className="mb-6 space-y-4">
          {PROJECTS_HEADER_GROUPS.map((group) => {
            const groupItems = group.keys
              .map((k) => contentByKey[k])
              .filter(Boolean)
              .sort((a, b) => a.sort_order - b.sort_order);
            if (groupItems.length === 0) return null;
            return (
              <motion.div key={group.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <AdminSectionCard label={group.label}>
                  <div className="space-y-4 px-4 pb-4">
                    {groupItems.map((item) => (
                      <SiteContentField
                        key={item.id}
                        item={item}
                        onSave={handleContentSave}
                        saving={contentSaving === item.key}
                      />
                    ))}
                  </div>
                </AdminSectionCard>
              </motion.div>
            );
          })}
        </div>
      )}

      {!projects.length ? (
        <AdminEmptyState title="No projects yet" description="Add a project for the public site." />
      ) : (
        <div className="space-y-2">
          {projects.map((p) => (
            <AdminListRow
              key={p.id}
              title={p.title}
              meta={p.description}
              badge={
                p.featured ? (
                  <span className="border border-mist bg-[#7c3aed] px-2 py-0.5 text-[10px] uppercase tracking-wide text-ink">
                    Featured
                  </span>
                ) : null
              }
              actions={
                <>
                  {p.demo ? (
                    <a href={p.demo} target="_blank" rel="noopener noreferrer">
                      <AdminButton size="sm" variant="ghost">
                        Demo <ExternalLink size={12} />
                      </AdminButton>
                    </a>
                  ) : null}
                  {p.github ? (
                    <a href={p.github} target="_blank" rel="noopener noreferrer">
                      <AdminButton size="sm" variant="ghost">
                        GitHub <ExternalLink size={12} />
                      </AdminButton>
                    </a>
                  ) : null}
                  <AdminButton
                    size="sm"
                    variant="secondary"
                    onClick={() => navigate(`/admin/projects/${p.id}`)}
                  >
                    <Pencil size={14} />
                    Edit
                  </AdminButton>
                  <AdminButton size="sm" variant="danger" onClick={() => void handleDelete(p.id)}>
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
