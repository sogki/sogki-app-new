// Supabase Edge Function: Gift API (public)
// GET  ?slug=sofia&k=<code>          -> page state (revealed cards only; hidden labels never leave the DB)
// POST { slug, k, position }         -> reveal one card (atomic, cooldown enforced in SQL)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

const SLUG_RE = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

function normalizeSlug(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function normalizeCode(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Compare without bailing out at the first differing character. */
function codesMatch(expected: string, provided: string): boolean {
  const a = new TextEncoder().encode(expected);
  const b = new TextEncoder().encode(provided);
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

type PageRow = {
  id: string;
  slug: string;
  recipient_name: string;
  title: string;
  message: string;
  cooldown_hours: number | string;
  access_code: string | null;
  is_active: boolean;
  /** Absent until migration 044 is applied; treat as cooldown. */
  reveal_mode?: 'cooldown' | 'single';
  /** Absent until migration 043 is applied; treat as on. */
  notify_on_reveal?: boolean;
};

async function loadAuthorizedPage(
  supabase: any,
  slug: string,
  code: string
): Promise<{ page: PageRow } | { response: Response }> {
  if (!slug || !SLUG_RE.test(slug)) {
    return { response: json({ error: 'not_found' }, 404) };
  }

  const { data: page, error } = await supabase
    .from('gift_pages')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('gift-api page lookup error:', error);
    return { response: json({ error: 'server_error' }, 500) };
  }
  if (!page || !page.is_active) {
    return { response: json({ error: 'not_found' }, 404) };
  }

  const expected = (page.access_code ?? '').trim();
  if (expected && !codesMatch(expected, code)) {
    return { response: json({ error: 'invalid_code' }, 403) };
  }

  return { page: page as PageRow };
}

type ItemRow = { label: string; revealed_at: string | null; card_position: number | null; sort_order: number };

/**
 * Single-pick pages: once the one card is chosen, show what the other cards held.
 * Unopened items fill the free positions in sort order.
 */
function lockedCards(rows: ItemRow[]): { position: number; label: string }[] {
  const taken = new Set(rows.filter((r) => r.card_position !== null).map((r) => r.card_position as number));
  const free: number[] = [];
  for (let i = 0; i < rows.length; i++) if (!taken.has(i)) free.push(i);
  return rows
    .filter((r) => !r.revealed_at)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((r, i) => ({ position: free[i], label: r.label }))
    .filter((c) => c.position !== undefined);
}

async function loadItems(supabase: any, pageId: string): Promise<ItemRow[] | null> {
  const { data, error } = await supabase
    .from('gift_items')
    .select('label, revealed_at, card_position, sort_order')
    .eq('page_id', pageId);
  if (error) {
    console.error('gift-api items error:', error);
    return null;
  }
  return (data ?? []) as ItemRow[];
}

async function handleGet(supabase: any, url: URL) {
  const slug = normalizeSlug(url.searchParams.get('slug'));
  const code = normalizeCode(url.searchParams.get('k'));

  const result = await loadAuthorizedPage(supabase, slug, code);
  if ('response' in result) return result.response;
  const { page } = result;

  const rows = await loadItems(supabase, page.id);
  if (!rows) return json({ error: 'server_error' }, 500);
  const single = page.reveal_mode === 'single';
  const revealed = rows
    .filter((r: any) => r.revealed_at && r.card_position !== null)
    .map((r: any) => ({
      position: r.card_position as number,
      label: r.label as string,
      revealed_at: r.revealed_at as string,
    }))
    .sort((a: any, b: any) => a.position - b.position);

  const totalCards = rows.length;
  const singleDone = single && revealed.length > 0;
  const allRevealed = totalCards > 0 && (revealed.length === totalCards || singleDone);

  let nextRevealAt: string | null = null;
  if (!allRevealed && revealed.length > 0) {
    const last = Math.max(...revealed.map((r: any) => new Date(r.revealed_at).getTime()));
    const next = last + Number(page.cooldown_hours) * 3_600_000;
    if (next > Date.now()) nextRevealAt = new Date(next).toISOString();
  }

  return json({
    recipient_name: page.recipient_name,
    title: page.title,
    message: page.message,
    total_cards: totalCards,
    revealed,
    all_revealed: allRevealed,
    reveal_mode: single ? 'single' : 'cooldown',
    locked: singleDone ? lockedCards(rows) : [],
    cooldown_hours: Number(page.cooldown_hours),
    next_reveal_at: nextRevealAt,
    server_time: new Date().toISOString(),
  });
}

async function handlePost(supabase: any, req: Request) {
  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const slug = normalizeSlug(body.slug);
  const code = normalizeCode(body.k);
  const position = body.position;

  if (typeof position !== 'number' || !Number.isInteger(position) || position < 0 || position > 10_000) {
    return json({ error: 'invalid_position' }, 400);
  }

  const result = await loadAuthorizedPage(supabase, slug, code);
  if ('response' in result) return result.response;
  const { page } = result;

  const { data, error } = await supabase.rpc('reveal_gift_item', {
    p_slug: slug,
    p_position: position,
  });

  if (error) {
    console.error('gift-api reveal error:', error);
    return json({ error: 'server_error' }, 500);
  }

  const outcome = (data ?? {}) as Record<string, any>;
  const serverTime = new Date().toISOString();

  switch (outcome.status) {
    case 'revealed':
      if (page.notify_on_reveal !== false) {
        runInBackground(notifyReveal(supabase, page, outcome.item));
      }
      let locked: { position: number; label: string }[] = [];
      if (page.reveal_mode === 'single') {
        const rows = await loadItems(supabase, page.id);
        if (rows) locked = lockedCards(rows);
      }
      return json({
        item: outcome.item,
        next_reveal_at: outcome.next_reveal_at ?? null,
        all_revealed: Boolean(outcome.all_revealed),
        locked,
        server_time: serverTime,
      });
    case 'cooling_down':
      return json(
        { error: 'cooling_down', next_reveal_at: outcome.next_reveal_at ?? null, server_time: serverTime },
        429
      );
    case 'position_taken':
      return json({ error: 'position_taken' }, 409);
    case 'all_revealed':
      return json({ error: 'all_revealed' }, 409);
    case 'empty':
      return json({ error: 'empty' }, 409);
    case 'invalid_position':
      return json({ error: 'invalid_position' }, 400);
    case 'not_found':
      return json({ error: 'not_found' }, 404);
    default:
      console.error('gift-api unexpected reveal outcome:', outcome);
      return json({ error: 'server_error' }, 500);
  }
}

declare const EdgeRuntime: { waitUntil(promise: Promise<unknown>): void } | undefined;

/** Let the response go out without waiting on slow side effects (email). */
function runInBackground(task: Promise<unknown>) {
  const safe = task.catch((err) => console.error('gift-api background task error:', err));
  if (typeof EdgeRuntime !== 'undefined' && EdgeRuntime?.waitUntil) {
    EdgeRuntime.waitUntil(safe);
  }
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function notifyReveal(
  supabase: any,
  page: PageRow,
  item: { position: number; label: string; revealed_at: string }
) {
  const { data: keys } = await supabase
    .from('keys')
    .select('key, value')
    .in('key', [
      'RESEND_API_KEY',
      'ADMIN_EMAIL_FROM',
      'GIFT_NOTIFY_EMAIL_TO',
      'SITE_CONTACT_EMAIL_TO',
      'ADMIN_EMAIL_TO',
    ]);
  const keyMap = Object.fromEntries((keys ?? []).map((row: any) => [row.key, row.value]));
  const resendKey = keyMap['RESEND_API_KEY'];
  const emailTo = keyMap['GIFT_NOTIFY_EMAIL_TO'] || keyMap['SITE_CONTACT_EMAIL_TO'] || keyMap['ADMIN_EMAIL_TO'];
  const emailFrom = keyMap['ADMIN_EMAIL_FROM'] || 'Sogki Gifts <onboarding@resend.dev>';
  if (!resendKey || resendKey === 'REPLACE_ME' || !emailTo) {
    console.warn('gift-api: reveal email skipped (Resend not configured)');
    return;
  }

  const { data: items } = await supabase
    .from('gift_items')
    .select('label, revealed_at')
    .eq('page_id', page.id);
  const all = (items ?? []) as { label: string; revealed_at: string | null }[];
  const opened = all
    .filter((i) => i.revealed_at)
    .sort((a, b) => Date.parse(a.revealed_at!) - Date.parse(b.revealed_at!));

  const who = page.recipient_name || page.slug;
  const when = new Date(item.revealed_at).toUTCString();
  const adminUrl = `https://www.sogki.dev/admin/gifts/${page.id}`;
  const openedList = opened.map((i) => `<li>${escapeHtml(i.label)}</li>`).join('');

  const html = `
    <h2>${escapeHtml(who)} opened a gift card</h2>
    <p style="font-size:18px"><strong>${escapeHtml(item.label)}</strong></p>
    <p>Card ${item.position + 1} · ${escapeHtml(when)} · ${opened.length}/${all.length} opened</p>
    <p><strong>Opened so far:</strong></p>
    <ol>${openedList}</ol>
    <p><a href="${adminUrl}">View in admin</a> · <a href="https://${escapeHtml(page.slug)}.sogki.dev/">${escapeHtml(page.slug)}.sogki.dev</a></p>
  `;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: emailFrom,
      to: [emailTo],
      subject: `[Gift] ${who} opened: ${item.label}`,
      html,
    }),
  });
  if (!res.ok) {
    console.error('gift-api resend error:', await res.json().catch(() => ({})));
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'GET' && req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    if (req.method === 'GET') return await handleGet(supabase, new URL(req.url));
    return await handlePost(supabase, req);
  } catch (err) {
    console.error('gift-api error:', err);
    return json({ error: 'server_error' }, 500);
  }
});
