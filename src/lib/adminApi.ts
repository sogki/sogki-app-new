import { SUPABASE_URL } from '../config/bootstrap';

const FUNCTIONS_URL = `${SUPABASE_URL}/functions/v1`;

export type MailIdentity = {
  id: string;
  local_part: string;
  display_name: string;
  signature_html: string;
  signature_text: string;
  is_active: boolean;
  email: string;
  domain: string;
  created_at: string;
  updated_at: string;
};

export type MailIdentityInput = {
  local_part: string;
  display_name?: string;
  signature_html?: string;
  signature_text?: string;
  is_active?: boolean;
};

export type MailMessageSummary = {
  id: string;
  direction: 'inbound' | 'outbound';
  identity_id: string | null;
  resend_email_id: string | null;
  from_address: string;
  to_addresses: string[];
  cc_addresses: string[];
  subject: string;
  message_id: string | null;
  in_reply_to: string | null;
  thread_key: string | null;
  is_read: boolean;
  created_at: string;
};

export type MailMessage = MailMessageSummary & {
  html_body: string | null;
  text_body: string | null;
};

export type GiftRevealMode = 'cooldown' | 'single';

export type GiftPageInput = {
  slug: string;
  recipient_name: string;
  title: string;
  message: string;
  cooldown_hours: number;
  access_code: string | null;
  is_active: boolean;
  notify_on_reveal: boolean;
  /** `single`: they open one card and the rest lock. */
  reveal_mode: GiftRevealMode;
  /** Item labels in display order. Omit to leave items untouched. */
  items?: string[];
};

export type GiftPageSummary = {
  id: string;
  slug: string;
  recipient_name: string;
  title: string;
  message: string;
  cooldown_hours: number | string;
  access_code: string | null;
  is_active: boolean;
  /** Missing until migration 043 is applied. */
  notify_on_reveal?: boolean;
  /** Missing until migration 044 is applied. */
  reveal_mode?: GiftRevealMode;
  created_at: string;
  updated_at: string;
  item_count: number;
  revealed_count: number;
  revealed_items: { label: string; revealed_at: string; card_position: number | null }[];
};

export type GiftItem = {
  id: string;
  label: string;
  sort_order: number;
  revealed_at: string | null;
  card_position: number | null;
};

export type GiftPageDetail = Omit<GiftPageSummary, 'item_count' | 'revealed_count' | 'revealed_items'> & {
  items: GiftItem[];
};

export function getAdminToken(): string | null {
  return localStorage.getItem('admin_token');
}

async function mailFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  if (!token) throw new Error('Not authenticated');

  const url = `${FUNCTIONS_URL}/admin-mail/${path.replace(/^\//, '')}`;
  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      'Cannot reach admin-mail. Deploy with: npx supabase functions deploy admin-mail'
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) throw new Error('Session expired. Please log in again.');
    throw new Error(resolveApiError(data, res.status));
  }
  return data as T;
}

export function setAdminToken(token: string): void {
  localStorage.setItem('admin_token', token);
}

export function clearAdminToken(): void {
  localStorage.removeItem('admin_token');
}

async function adminFetch(path: string, options: RequestInit = {}) {
  const token = getAdminToken();
  if (!token) throw new Error('Not authenticated');

  const url = `${FUNCTIONS_URL}/admin-api/${path.replace(/^\//, '')}`;
  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    if (msg.includes('fetch') || msg.includes('Failed')) {
      throw new Error(
        'Cannot reach admin API. Ensure the admin-api Edge Function is deployed with verify_jwt = false (see supabase/config.toml).'
      );
    }
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) throw new Error('Session expired. Please log in again.');
    throw new Error(resolveApiError(data, res.status));
  }
  return data;
}

function resolveApiError(data: unknown, status: number): string {
  if (typeof data === 'string' && data.trim()) return data;
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    const primary = obj.error;
    if (typeof primary === 'string' && primary.trim()) return primary;
    if (primary && typeof primary === 'object') {
      const nested = primary as Record<string, unknown>;
      if (typeof nested.message === 'string' && nested.message.trim()) return nested.message;
      if (typeof nested.details === 'string' && nested.details.trim()) return nested.details;
      if (typeof nested.hint === 'string' && nested.hint.trim()) return nested.hint;
      if (typeof nested.code === 'string' && nested.code.trim()) return `Error code: ${nested.code}`;
    }
    if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
  }
  return `HTTP ${status}`;
}

export const adminApi = {
  get: (path: string) => adminFetch(path),
  post: (path: string, body: unknown) =>
    adminFetch(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path: string, body: unknown) =>
    adminFetch(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path: string, body: unknown) =>
    adminFetch(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path: string) => adminFetch(path, { method: 'DELETE' }),

  collections: () => adminApi.get('collections'),
  assets: (collectionId?: string) =>
    adminApi.get(collectionId ? `assets?collection_id=${collectionId}` : 'assets'),
  createCollection: (data: unknown) => adminApi.post('collections', data),
  updateCollection: (id: string, data: unknown) => adminApi.patch(`collections/${id}`, data),
  deleteCollection: (id: string) => adminApi.delete(`collections/${id}`),
  createAsset: (data: unknown) => adminApi.post('assets', data),
  updateAsset: (id: string, data: unknown) => adminApi.patch(`assets/${id}`, data),
  deleteAsset: (id: string) => adminApi.delete(`assets/${id}`),

  blogs: () => adminApi.get('blogs'),
  blog: (id: string) => adminApi.get(`blogs/${id}`),
  createBlog: (data: unknown) => adminApi.post('blogs', data),
  updateBlog: (id: string, data: unknown) => adminApi.patch(`blogs/${id}`, data),
  deleteBlog: (id: string) => adminApi.delete(`blogs/${id}`),

  projects: () => adminApi.get('projects'),
  createProject: (data: unknown) => adminApi.post('projects', data),
  updateProject: (id: string, data: unknown) => adminApi.patch(`projects/${id}`, data),
  deleteProject: (id: string) => adminApi.delete(`projects/${id}`),

  social: () => adminApi.get('social'),
  updateSocial: (id: string, data: unknown) => adminApi.patch(`social/${id}`, data),
  createSocial: (data: unknown) => adminApi.post('social', data),
  deleteSocial: (id: string) => adminApi.delete(`social/${id}`),

  footer: () => adminApi.get('footer'),
  updateFooter: (key: string, value: unknown) => adminApi.post('footer', { key, value }),

  siteContent: (section?: string) =>
    adminApi.get(section ? `site_content?section=${encodeURIComponent(section)}` : 'site_content'),
  updateSiteContent: (key: string, value: unknown, meta?: { content_type?: string; section?: string; label?: string }) =>
    adminApi.post('site_content', { key, value, ...meta }),

  uploadBlogImage: async (file: File, blogId?: string, alt?: string): Promise<string> => {
    const token = getAdminToken();
    if (!token) throw new Error('Not authenticated');
    const form = new FormData();
    form.append('file', file, file.name);
    form.append('filename', file.name);
    if (blogId) form.append('blog_id', blogId);
    if (alt) form.append('alt', alt);

    const res = await fetch(`${FUNCTIONS_URL}/admin-api/blogs/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(resolveApiError(data, res.status));
    }
    return (data as { url: string }).url;
  },

  resourcePacks: () => adminApi.get('resourcepacks'),
  resourcePackApiAccess: () => adminApi.get('resourcepacks/api-access') as Promise<{ enabled?: boolean }>,
  setResourcePackApiAccess: (enabled: boolean) =>
    adminApi.put('resourcepacks/api-access', { enabled }) as Promise<{ enabled: boolean }>,
  updateResourcePack: (id: string, data: unknown) => adminApi.patch(`resourcepacks/${id}`, data),
  deleteResourcePack: (id: string) => adminApi.delete(`resourcepacks/${id}`),
  binderShowcases: () => adminApi.get('binder_showcases'),
  createBinderShowcase: (data: unknown) => adminApi.post('binder_showcases', data),
  updateBinderShowcase: (id: string, data: unknown) => adminApi.patch(`binder_showcases/${id}`, data),
  deleteBinderShowcase: (id: string) => adminApi.delete(`binder_showcases/${id}`),
  createBinderShowcaseImage: (data: unknown) => adminApi.post('binder_showcase_images', data),
  updateBinderShowcaseImage: (id: string, data: unknown) => adminApi.patch(`binder_showcase_images/${id}`, data),
  deleteBinderShowcaseImage: (id: string) => adminApi.delete(`binder_showcase_images/${id}`),
  createBinderShowcaseSet: (data: unknown) => adminApi.post('binder_showcase_sets', data),
  updateBinderShowcaseSet: (id: string, data: unknown) => adminApi.patch(`binder_showcase_sets/${id}`, data),
  deleteBinderShowcaseSet: (id: string) => adminApi.delete(`binder_showcase_sets/${id}`),

  collectionMasterSets: () => adminApi.get('collection_master_sets'),
  createCollectionMasterSet: (data: unknown) => adminApi.post('collection_master_sets', data),
  updateCollectionMasterSet: (id: string, data: unknown) =>
    adminApi.patch(`collection_master_sets/${id}`, data),
  deleteCollectionMasterSet: (id: string) => adminApi.delete(`collection_master_sets/${id}`),

  uploadGraphicMedia: async (file: File, folder?: string): Promise<{ url: string; path: string }> => {
    const token = getAdminToken();
    if (!token) throw new Error('Not authenticated');
    const form = new FormData();
    form.append('file', file, file.name);
    form.append('filename', file.name);
    if (folder) form.append('folder', folder);
    const res = await fetch(`${FUNCTIONS_URL}/admin-api/assets/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(resolveApiError(data, res.status));
    }
    return data as { url: string; path: string };
  },

  uploadBinderShowcaseImage: async (file: File): Promise<{ url: string; path: string }> => {
    const token = getAdminToken();
    if (!token) throw new Error('Not authenticated');
    const form = new FormData();
    form.append('file', file, file.name);
    form.append('filename', file.name);
    const res = await fetch(`${FUNCTIONS_URL}/admin-api/binder_showcases/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(resolveApiError(data, res.status));
    }
    return data as { url: string; path: string };
  },

  uploadResourcePack: async (
    file: File,
    data: {
      name: string;
      version: string;
      description?: string;
      is_active: boolean;
      auto_deactivate_previous?: boolean;
      group_key?: string;
    }
  ) => {
    const token = getAdminToken();
    if (!token) throw new Error('Not authenticated');

    const form = new FormData();
    form.append('file', file, file.name);
    form.append('filename', file.name);
    form.append('name', data.name);
    form.append('version', data.version);
    form.append('is_active', String(Boolean(data.is_active)));
    form.append('auto_deactivate_previous', String(Boolean(data.auto_deactivate_previous)));
    if (data.group_key) form.append('group_key', data.group_key);
    if (data.description) form.append('description', data.description);

    const res = await fetch(`${FUNCTIONS_URL}/admin-api/resourcepacks/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(resolveApiError(payload, res.status));
    }
    return payload;
  },

  giftPages: () => adminApi.get('gift_pages') as Promise<GiftPageSummary[]>,
  giftPage: (id: string) => adminApi.get(`gift_pages/${id}`) as Promise<GiftPageDetail>,
  createGiftPage: (data: GiftPageInput) => adminApi.post('gift_pages', data) as Promise<GiftPageDetail>,
  updateGiftPage: (id: string, data: Partial<GiftPageInput>) =>
    adminApi.patch(`gift_pages/${id}`, data) as Promise<GiftPageDetail>,
  deleteGiftPage: (id: string) => adminApi.delete(`gift_pages/${id}`),
  setGiftItems: (id: string, items: string[]) =>
    adminApi.post(`gift_pages/${id}/items`, { items }) as Promise<GiftPageDetail>,
  resetGiftPage: (id: string) => adminApi.post(`gift_pages/${id}/reset`, {}) as Promise<GiftPageDetail>,

  cvs: () => adminApi.get('cvs'),
  createCv: (data: unknown) => adminApi.post('cvs', data),
  updateCv: (id: string, data: unknown) => adminApi.patch(`cvs/${id}`, data),
  deleteCv: (id: string) => adminApi.delete(`cvs/${id}`),
  reextractCv: (id: string) => adminApi.post(`cvs/${id}/reextract`, {}),
  cvSignedUrl: (id: string, expiresIn = 3600) =>
    adminApi.get(`cvs/${id}/signed-url?expires_in=${expiresIn}`),

  uploadCv: async (
    file: File,
    data: {
      title: string;
      notes?: string;
      is_active: boolean;
      preview?: Blob | null;
    }
  ) => {
    const token = getAdminToken();
    if (!token) throw new Error('Not authenticated');

    const form = new FormData();
    form.append('file', file, file.name);
    form.append('filename', file.name);
    form.append('title', data.title);
    form.append('is_active', String(Boolean(data.is_active)));
    if (data.notes) form.append('notes', data.notes);
    if (data.preview) {
      form.append('preview', data.preview, 'preview.png');
    }

    const res = await fetch(`${FUNCTIONS_URL}/admin-api/cvs/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(resolveApiError(payload, res.status));
    }
    return payload;
  },

  sendCvEmail: async (payload: { cvId?: string; includeAll?: boolean; message?: string }) => {
    const token = getAdminToken();
    if (!token) throw new Error('Not authenticated');
    let res: Response;
    try {
      res = await fetch(`${FUNCTIONS_URL}/admin-cv-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
    } catch {
      throw new Error(
        'Cannot reach admin-cv-email. Ensure the function is deployed (npx supabase functions deploy admin-cv-email).'
      );
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(resolveApiError(data, res.status));
    }
    return data;
  },

  mailMeta: () => mailFetch<{ domain: string }>('meta'),
  mailIdentities: () => mailFetch<MailIdentity[]>('identities'),
  mailCreateIdentity: (body: MailIdentityInput) =>
    mailFetch<MailIdentity>('identities', { method: 'POST', body: JSON.stringify(body) }),
  mailUpdateIdentity: (id: string, body: Partial<MailIdentityInput>) =>
    mailFetch<MailIdentity>(`identities/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  mailDeleteIdentity: (id: string) =>
    mailFetch<{ ok: boolean }>(`identities/${id}`, { method: 'DELETE' }),
  mailMessages: (box: 'inbox' | 'sent' = 'inbox') =>
    mailFetch<MailMessageSummary[]>(`messages?box=${box}`),
  mailMessage: (id: string) => mailFetch<MailMessage>(`messages/${id}`),
  mailMarkRead: (id: string, is_read: boolean) =>
    mailFetch<MailMessage>(`messages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_read }),
    }),
  mailSend: (body: {
    identity_id: string;
    to: string | string[];
    subject: string;
    html?: string;
    text?: string;
    reply_to_message_id?: string;
  }) => mailFetch<{ ok: boolean; message: MailMessage }>('send', { method: 'POST', body: JSON.stringify(body) }),

  /** Neural TTS for Ei — returns mp3 + provider + voice id. */
  eiSpeakAudio: async (
    text: string
  ): Promise<{ buffer: ArrayBuffer; provider: string; voiceId?: string }> => {
    const token = getAdminToken();
    if (!token) throw new Error('Not authenticated');
    let res: Response;
    try {
      res = await fetch(`${FUNCTIONS_URL}/ei-speak`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text }),
      });
    } catch {
      throw new Error(
        'Cannot reach ei-speak. Deploy with: npx supabase functions deploy ei-speak'
      );
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(resolveApiError(data, res.status));
    }
    const provider = res.headers.get('X-Ei-Voice-Provider') || 'neural';
    const voiceId = res.headers.get('X-Ei-Voice-Id') || undefined;
    return { buffer: await res.arrayBuffer(), provider, voiceId };
  },

  /** Ask Ei (LLM) for a spoken-style reply. May mutate dashboard/CVs via tools. */
  eiChat: async (payload: {
    message: string;
    displayName?: string;
    context?: string;
  }): Promise<{ reply: string; didMutate?: boolean }> => {
    const token = getAdminToken();
    if (!token) throw new Error('Not authenticated');
    let res: Response;
    try {
      res = await fetch(`${FUNCTIONS_URL}/ei-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
    } catch {
      throw new Error('Cannot reach ei-chat. Deploy with: npx supabase functions deploy ei-chat');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(resolveApiError(data, res.status));
    }
    const reply = typeof (data as { reply?: string }).reply === 'string'
      ? (data as { reply: string }).reply.trim()
      : '';
    if (!reply) throw new Error('Empty reply from Ei');
    return {
      reply,
      didMutate: Boolean((data as { didMutate?: boolean }).didMutate),
    };
  },

  /** Transcribe a recorded utterance with OpenAI Whisper. */
  eiTranscribe: async (blob: Blob): Promise<{ text: string }> => {
    const token = getAdminToken();
    if (!token) throw new Error('Not authenticated');
    const form = new FormData();
    const type = blob.type || 'audio/webm';
    const ext = type.includes('mp4') ? 'mp4' : type.includes('ogg') ? 'ogg' : 'webm';
    form.append('file', blob, `speech.${ext}`);
    let res: Response;
    try {
      res = await fetch(`${FUNCTIONS_URL}/ei-transcribe`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
    } catch {
      throw new Error(
        'Cannot reach ei-transcribe. Deploy with: npx supabase functions deploy ei-transcribe'
      );
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(resolveApiError(data, res.status));
    }
    const text =
      typeof (data as { text?: string }).text === 'string'
        ? (data as { text: string }).text.trim()
        : '';
    if (!text) throw new Error('No speech detected');
    return { text };
  },

  lifeInvestment: (symbol = 'VUAG.L') =>
    adminApi.get(`life_investments?symbol=${encodeURIComponent(symbol)}`),
  saveLifeInvestment: (data: {
    symbol?: string;
    holdings: number;
    invested?: number | null;
    broker_price?: number | null;
    broker_value?: number | null;
    broker_day_pnl?: number | null;
    name?: string;
    exchange?: string;
    notes?: string | null;
  }) => adminApi.put('life_investments', data),

  lifeDashboard: () => adminApi.get('life-dashboard'),
  saveLifeDashboard: (data: { payload?: unknown; layout?: unknown }) =>
    adminApi.put('life-dashboard', data),
};
