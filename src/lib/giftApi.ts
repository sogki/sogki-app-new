import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../config/bootstrap';

const GIFT_API_URL = `${SUPABASE_URL}/functions/v1/gift-api`;

export type RevealedCard = {
  position: number;
  label: string;
  revealed_at: string;
};

export type GiftState = {
  recipient_name: string;
  title: string;
  message: string;
  total_cards: number;
  revealed: RevealedCard[];
  all_revealed: boolean;
  /** Missing on older deployments; treat as `cooldown`. */
  reveal_mode?: 'cooldown' | 'single';
  /** Single-pick pages, after the pick: what the other cards held. */
  locked?: LockedCard[];
  cooldown_hours: number;
  next_reveal_at: string | null;
  server_time: string;
};

export type LockedCard = {
  position: number;
  label: string;
};

export type RevealResponse = {
  item: RevealedCard;
  next_reveal_at: string | null;
  all_revealed: boolean;
  locked?: LockedCard[];
  server_time: string;
};

export class GiftApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly nextRevealAt: string | null;
  readonly serverTime: string | null;

  constructor(
    code: string,
    status: number,
    extra: { nextRevealAt?: string | null; serverTime?: string | null } = {}
  ) {
    super(code);
    this.name = 'GiftApiError';
    this.code = code;
    this.status = status;
    this.nextRevealAt = extra.nextRevealAt ?? null;
    this.serverTime = extra.serverTime ?? null;
  }
}

const headers = {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  apikey: SUPABASE_ANON_KEY,
};

async function parse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new GiftApiError(typeof data.error === 'string' ? data.error : 'server_error', res.status, {
      nextRevealAt: typeof data.next_reveal_at === 'string' ? data.next_reveal_at : null,
      serverTime: typeof data.server_time === 'string' ? data.server_time : null,
    });
  }
  return data as T;
}

export async function fetchGiftState(slug: string, code: string): Promise<GiftState> {
  const params = new URLSearchParams({ slug });
  if (code) params.set('k', code);
  let res: Response;
  try {
    res = await fetch(`${GIFT_API_URL}?${params.toString()}`, { headers });
  } catch {
    throw new GiftApiError('network_error', 0);
  }
  return parse<GiftState>(res);
}

export async function revealGiftCard(
  slug: string,
  code: string,
  position: number
): Promise<RevealResponse> {
  let res: Response;
  try {
    res = await fetch(GIFT_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({ slug, k: code, position }),
    });
  } catch {
    throw new GiftApiError('network_error', 0);
  }
  return parse<RevealResponse>(res);
}

const codeKey = (slug: string) => `gift-code:${slug}`;

/** Read the access code from `?k=`, persisting it so the plain URL works afterwards. */
export function resolveAccessCode(slug: string): string {
  let fromUrl = '';
  try {
    const url = new URL(window.location.href);
    fromUrl = (url.searchParams.get('k') ?? '').trim();
    if (fromUrl) {
      localStorage.setItem(codeKey(slug), fromUrl);
      url.searchParams.delete('k');
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    }
  } catch {
    // Storage or history unavailable — fall through.
  }
  if (fromUrl) return fromUrl;
  try {
    return localStorage.getItem(codeKey(slug)) ?? '';
  } catch {
    return '';
  }
}

export function saveAccessCode(slug: string, code: string): void {
  try {
    localStorage.setItem(codeKey(slug), code);
  } catch {
    /* ignore */
  }
}
