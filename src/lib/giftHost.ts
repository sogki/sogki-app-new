/**
 * Gift pages live on wildcard subdomains (<slug>.sogki.dev). The same SPA bundle
 * serves every host, so the app decides what to render from the hostname.
 */

export const GIFT_BASE_DOMAIN = 'sogki.dev';

const SLUG_RE = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

/** Subdomains that must never be treated as a gift page (keep in sync with admin-api). */
export const GIFT_RESERVED_SLUGS: ReadonlySet<string> = new Set([
  'www', 'admin', 'api', 'mail', 'app', 'gift', 'cname', 'ftp', 'smtp', 'imap', 'pop', 'ns1', 'ns2',
  'webmail', 'blog', 'dev', 'staging', 'status', 'cdn', 'assets', 'static', 'send', 'resend',
]);

export type GiftLocationLike = {
  hostname: string;
  search?: string;
};

function isUsableSlug(value: string): boolean {
  return SLUG_RE.test(value) && !GIFT_RESERVED_SLUGS.has(value);
}

function isLocalHost(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname === '::1'
  );
}

/**
 * Returns the gift slug for the current host, or null when this is the normal portfolio.
 *
 * - `sofia.sogki.dev`            -> "sofia"
 * - `www.sogki.dev`, `sogki.dev` -> null
 * - `a.b.sogki.dev`              -> null (only a single label is a gift page)
 * - `sofia.localhost`            -> "sofia" (works in Chromium/Firefox without DNS)
 * - `localhost/?gift=sofia`      -> "sofia" (dev fallback)
 * - preview/other hosts          -> null
 */
export function getGiftSlug(
  location: GiftLocationLike = window.location
): string | null {
  const hostname = location.hostname.trim().toLowerCase().replace(/\.$/, '');

  const suffix = `.${GIFT_BASE_DOMAIN}`;
  if (hostname.endsWith(suffix)) {
    const label = hostname.slice(0, -suffix.length);
    return isUsableSlug(label) ? label : null;
  }

  if (hostname.endsWith('.localhost')) {
    const label = hostname.slice(0, -'.localhost'.length);
    return isUsableSlug(label) ? label : null;
  }

  if (isLocalHost(hostname)) {
    const param = new URLSearchParams(location.search ?? '').get('gift');
    const slug = param?.trim().toLowerCase() ?? '';
    return slug && isUsableSlug(slug) ? slug : null;
  }

  return null;
}

/** Share link shown in the admin panel. */
export function buildGiftLink(slug: string, accessCode?: string | null): string {
  const base = `https://${slug}.${GIFT_BASE_DOMAIN}/`;
  const code = accessCode?.trim();
  return code ? `${base}?k=${encodeURIComponent(code)}` : base;
}
