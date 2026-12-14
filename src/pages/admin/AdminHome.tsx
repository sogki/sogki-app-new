import { useEffect, useMemo, useState } from 'react';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import AdminPageLayout from './AdminPageLayout';
import { SiteContentField } from './SiteContentField';
import HomeStatsEditor, { type HomeStatRow } from './HomeStatsEditor';

type SiteContentItem = {
  id: string;
  key: string;
  value: unknown;
  content_type: string;
  section: string;
  label: string | null;
  sort_order: number;
};

type HomeTabId = 'hero' | 'about' | 'features';

type FieldBlock = {
  title: string;
  hint?: string;
  keys: string[];
};

const TABS: { id: HomeTabId; label: string; labelJp: string }[] = [
  { id: 'hero', label: 'Hero', labelJp: 'ヒーロー' },
  { id: 'about', label: 'About', labelJp: '私について' },
  { id: 'features', label: 'Features', labelJp: '提供する価値' },
];

const TAB_BLOCKS: Record<HomeTabId, FieldBlock[]> = {
  hero: [
    {
      title: 'Title & subtitle',
      hint: 'Brand line at the top of the homepage.',
      keys: ['hero.title', 'hero.subtitle_jp', 'hero.subtitle'],
    },
    {
      title: 'Description',
      keys: ['hero.description_1', 'hero.description_2'],
    },
    {
      title: 'Call to action',
      keys: ['hero.cta_projects', 'hero.cta_contact'],
    },
  ],
  about: [
    {
      title: 'Section titles',
      keys: ['about.section_title', 'about.section_title_jp'],
    },
    {
      title: 'Bio',
      keys: ['about.bio_1', 'about.bio_2', 'about.bio_3'],
    },
    {
      title: 'Stats headings',
      keys: ['about.stats_title', 'about.stats_title_jp'],
    },
  ],
  features: [
    {
      title: 'Section titles',
      keys: ['features.section_title', 'features.section_title_jp'],
    },
  ],
};

export default function AdminHome() {
  const { toast } = useAdminToast();
  const [items, setItems] = useState<SiteContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [tab, setTab] = useState<HomeTabId>('hero');

  const fetch = () => {
    setLoading(true);
    setError(null);
    adminApi
      .siteContent()
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => fetch(), []);

  const handleSave = async (key: string, value: unknown) => {
    setSaving(key);
    try {
      await adminApi.updateSiteContent(key, value);
      toast.success('Content saved.');
      fetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(null);
    }
  };

  const byKey = useMemo(
    () => Object.fromEntries(items.map((i) => [i.key, i])),
    [items]
  );

  const statsItem = byKey['about.stats'];
  const blocks = TAB_BLOCKS[tab];

  return (
    <AdminPageLayout
      title="Home Page Content"
      titleJp="ホーム"
      description="Edit homepage copy by section. Stats use a structured editor — no JSON."
      loading={loading}
      error={error}
      onRetry={fetch}
    >
      <div className="mb-6 flex flex-wrap gap-2 border-b border-mist/25 pb-3">
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`border px-4 py-2 text-left transition-colors ${
                active
                  ? 'border-mist bg-[#7c3aed]/20 text-ink'
                  : 'border-mist/25 bg-void text-white/60 hover:border-mist/50 hover:text-ink'
              }`}
            >
              <span className="font-display block text-sm">{item.label}</span>
              <span className="font-jp mt-0.5 block text-[11px] text-mist/80">{item.labelJp}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {blocks.map((block) => {
          const blockItems = block.keys
            .map((k) => byKey[k])
            .filter(Boolean)
            .sort((a, b) => a.sort_order - b.sort_order);
          if (blockItems.length === 0) return null;

          return (
            <section key={`${tab}-${block.title}`} className="border border-mist/30 bg-void">
              <div className="border-b border-mist/20 px-4 py-3 sm:px-5">
                <h2 className="font-display text-lg text-ink">{block.title}</h2>
                {block.hint ? (
                  <p className="mt-1 text-xs text-white/50">{block.hint}</p>
                ) : null}
              </div>
              <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
                {blockItems.map((item) => (
                  <div
                    key={item.id}
                    className={
                      item.content_type === 'richtext' ||
                      (typeof item.value === 'string' && item.value.length > 80)
                        ? 'sm:col-span-2'
                        : undefined
                    }
                  >
                    <SiteContentField
                      item={item}
                      onSave={handleSave}
                      saving={saving === item.key}
                    />
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {tab === 'about' && statsItem ? (
          <section className="border border-mist/30 bg-void">
            <div className="border-b border-mist/20 px-4 py-3 sm:px-5">
              <h2 className="font-display text-lg text-ink">Stats</h2>
              <p className="mt-1 text-xs text-white/50">
                Numbers shown in the About / stats strip on the site.
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <HomeStatsEditor
                value={statsItem.value}
                saving={saving === 'about.stats'}
                onSave={(next: HomeStatRow[]) => handleSave('about.stats', next)}
              />
            </div>
          </section>
        ) : null}
      </div>
    </AdminPageLayout>
  );
}
