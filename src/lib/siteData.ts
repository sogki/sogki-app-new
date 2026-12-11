import { supabase } from './supabase';
import {
  type Project,
  parseProjectMetrics,
} from './projectTypes';

export type { Project, ProjectMetric, ProjectStatus, ProjectTier } from './projectTypes';
export { PROJECT_STATUS_LABELS, projectAccent, projectHref } from './projectTypes';

function mapProjectRow(row: Record<string, unknown>): Project {
  const title = row.title as string;
  const rawSlug = (row.slug as string | null) ?? null;
  const isArcpedia =
    title === 'ArcRaiders Companion' ||
    title === 'ARCPedia' ||
    rawSlug === 'arc-raiders-companion' ||
    rawSlug === 'arcpedia';
  const isBinderly = title === 'Binderly TCG' || rawSlug === 'binderly-tcg';
  const slug = isArcpedia ? rawSlug || 'arcpedia' : rawSlug;

  return {
    id: row.id as string,
    title: isArcpedia ? 'ARCPedia' : title,
    title_jp: isArcpedia ? 'ARCPedia' : ((row.title_jp as string | null) ?? null),
    description: (row.description as string) ?? '',
    technologies: (row.technologies as string[]) ?? [],
    github: (row.github as string | null) ?? null,
    demo: (row.demo as string | null) ?? null,
    featured: Boolean(row.featured),
    color: (row.color as string | null) ?? null,
    sort_order: (row.sort_order as number) ?? 0,
    slug,
    status: (row.status as Project['status']) ?? 'live',
    tier: (row.tier as Project['tier']) ?? 'supporting',
    tagline: isArcpedia
      ? ((row.tagline as string | null) ??
        'Live companion for Arc Raiders — events, maps, item intel, and raid planning.')
      : ((row.tagline as string | null) ?? null),
    status_note: (row.status_note as string | null) ?? null,
    long_description: (row.long_description as string | null) ?? null,
    hero_image_url: isBinderly
      ? 'https://vwdrdqkzjkfdmycomfvf.supabase.co/storage/v1/object/public/assets/binderly-preview.png'
      : ((row.hero_image_url as string | null) ?? null),
    screenshots: (row.screenshots as string[]) ?? [],
    metrics: parseProjectMetrics(row.metrics),
    accent_color: (row.accent_color as string | null) ?? null,
    show_demo_link: row.show_demo_link !== false,
  };
}

/** Preferred All Work order (main project excluded). Lower = earlier. */
const WORK_SORT_RANK: Record<string, number> = {
  arcpedia: 0,
  'arc-raiders-companion': 0,
  'cipher-security': 1,
  '50andbad-platform': 2,
  'profiles-after-dark': 3,
  'marlow-marketing': 4,
};

/**
 * Not shown in featured / hero / homepage Work surfaces.
 * Still listed on /projects, journey timeline, and the nav projects menu.
 */
const RETIRED_FROM_ACTIVE_SLUGS = new Set([
  'ranktheglobe',
  'blxr',
  'tiktok-live-api',
  'sentinel',
  'profiles-after-dark',
  'marlow-marketing',
]);

const RETIRED_FROM_ACTIVE_TITLE_MATCHERS = [
  'ranktheglobe',
  'stray kids',
  'blxr',
  'tiktok live',
  'sentinel',
  'profiles after dark',
  'marlow marketing',
];

export function isActivePortfolioProject(project: Pick<Project, 'slug' | 'title'>): boolean {
  const slug = (project.slug ?? '').toLowerCase();
  const title = project.title.toLowerCase();
  if (RETIRED_FROM_ACTIVE_SLUGS.has(slug)) return false;
  return !RETIRED_FROM_ACTIVE_TITLE_MATCHERS.some(
    (hint) => title === hint || title.includes(hint)
  );
}

export function getActivePortfolioProjects(projects: Project[]): Project[] {
  return sortWorkProjects(projects.filter(isActivePortfolioProject));
}

export function sortWorkProjects(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => {
    const rankA = WORK_SORT_RANK[a.slug ?? ''] ?? 1000 + a.sort_order;
    const rankB = WORK_SORT_RANK[b.slug ?? ''] ?? 1000 + b.sort_order;
    return rankA - rankB;
  });
}

export type SocialLink = {
  id: string;
  platform: string;
  url: string;
  handle: string | null;
  description: string | null;
  sort_order: number;
};

export type FooterConfig = {
  featured_projects: { name: string; url: string }[];
  quick_links: { name: string; href: string }[];
  tagline: string;
  philosophy: { en?: string; jp?: string };
};

export type SiteContentItem = {
  id: string;
  key: string;
  value: unknown;
  content_type: string;
  section: string;
  label: string | null;
  sort_order: number;
};

export type SiteContentMap = Record<string, unknown>;

export type Blog = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  preview_image_url: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export async function fetchBlogs(): Promise<Blog[]> {
  const { data, error } = await supabase
    .from('blogs')
    .select('*')
    .not('published_at', 'is', null)
    .order('published_at', { ascending: false });
  if (error) throw new Error(`Failed to fetch blogs: ${error.message}`);
  return (data ?? []) as Blog[];
}

export async function fetchBlogBySlug(slug: string): Promise<Blog | null> {
  const { data, error } = await supabase
    .from('blogs')
    .select('*')
    .eq('slug', slug)
    .not('published_at', 'is', null)
    .single();
  if (error || !data) return null;
  return data as Blog;
}

export async function fetchSiteContent(): Promise<SiteContentMap> {
  const { data, error } = await supabase
    .from('site_content')
    .select('key, value')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(`Failed to fetch site content: ${error.message}`);
  const rows = (data ?? []) as { key: string; value: unknown }[];
  const map: SiteContentMap = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export async function fetchProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(`Failed to fetch projects: ${error.message}`);
  return (data ?? []).map((row) => mapProjectRow(row as Record<string, unknown>));
}

export async function fetchProjectBySlug(slug: string): Promise<Project | null> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw new Error(`Failed to fetch project: ${error.message}`);
  if (!data) return null;
  return mapProjectRow(data as Record<string, unknown>);
}

export async function fetchSocialLinks(): Promise<SocialLink[]> {
  const { data, error } = await supabase
    .from('social_links')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(`Failed to fetch social links: ${error.message}`);
  return (data ?? []) as SocialLink[];
}

export async function fetchFooterConfig(): Promise<FooterConfig> {
  const { data, error } = await supabase.from('footer_config').select('key, value');
  if (error) throw new Error(`Failed to fetch footer config: ${error.message}`);
  const rows = (data ?? []) as { key: string; value: unknown }[];
  const config: Record<string, unknown> = {};
  for (const r of rows) {
    config[r.key] = r.value;
  }
  const taglineVal = config.tagline;
  const tagline = typeof taglineVal === 'string' ? taglineVal : '';
  return {
    featured_projects: (config.featured_projects as { name: string; url: string }[]) ?? [],
    quick_links: (config.quick_links as { name: string; href: string }[]) ?? [],
    tagline,
    philosophy: (config.philosophy as { en?: string; jp?: string }) ?? {},
  };
}

export type CollectionMasterSetEntry = {
  id: string;
  title: string;
  title_jp: string | null;
  description: string | null;
  progress_percent: number;
  /** Shown under the % (e.g. "182 / 198 cards") */
  subtitle: string | null;
  sort_order: number;
};

export async function fetchCollectionMasterSetEntries(): Promise<CollectionMasterSetEntry[]> {
  const { data, error } = await supabase
    .from('collection_master_set_entries')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(`Failed to fetch master set completion: ${error.message}`);
  return (data ?? []) as CollectionMasterSetEntry[];
}

export type BinderShowcaseImage = {
  id: string;
  showcase_id: string;
  public_url: string;
  storage_path: string | null;
  sort_order: number;
};

export type BinderShowcaseSet = {
  id: string;
  showcase_id: string;
  name: string;
  name_jp: string | null;
  /** Optional; shown above the progress bar on the collection page */
  description: string | null;
  completed: number;
  total: number;
  sort_order: number;
};

export type BinderShowcase = {
  id: string;
  title: string;
  title_jp: string | null;
  description: string | null;
  sort_order: number;
  binder_showcase_images: BinderShowcaseImage[];
  binder_showcase_sets: BinderShowcaseSet[];
};

function sortBinderNested<T extends { sort_order?: number }>(rows: T[] | null | undefined): T[] {
  return [...(rows ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export async function fetchBinderShowcases(): Promise<BinderShowcase[]> {
  const { data, error } = await supabase
    .from('binder_showcases')
    .select(
      `
      id,
      title,
      title_jp,
      description,
      sort_order,
      binder_showcase_images ( id, showcase_id, public_url, storage_path, sort_order ),
      binder_showcase_sets ( id, showcase_id, name, name_jp, description, completed, total, sort_order )
    `
    )
    .order('sort_order', { ascending: true });
  if (error) throw new Error(`Failed to fetch binder showcases: ${error.message}`);
  const rows = (data ?? []) as Record<string, unknown>[];
  return rows.map((row) => ({
    id: row.id as string,
    title: row.title as string,
    title_jp: (row.title_jp as string | null) ?? null,
    description: (row.description as string | null) ?? null,
    sort_order: (row.sort_order as number) ?? 0,
    binder_showcase_images: sortBinderNested(row.binder_showcase_images as BinderShowcaseImage[]),
    binder_showcase_sets: sortBinderNested(row.binder_showcase_sets as BinderShowcaseSet[]),
  }));
}
