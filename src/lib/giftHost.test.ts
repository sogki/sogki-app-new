import { describe, expect, it } from 'vitest';
import { buildGiftLink, getGiftSlug } from './giftHost';

const at = (hostname: string, search = '') => getGiftSlug({ hostname, search });

describe('getGiftSlug', () => {
  it('returns null for the apex and www', () => {
    expect(at('sogki.dev')).toBeNull();
    expect(at('www.sogki.dev')).toBeNull();
  });

  it('returns the subdomain label for gift hosts', () => {
    expect(at('sofia.sogki.dev')).toBe('sofia');
    expect(at('SOFIA.Sogki.Dev')).toBe('sofia');
    expect(at('sofia-2.sogki.dev.')).toBe('sofia-2');
  });

  it('ignores reserved subdomains', () => {
    for (const reserved of ['admin', 'api', 'mail', 'app', 'gift']) {
      expect(at(`${reserved}.sogki.dev`)).toBeNull();
    }
  });

  it('ignores multi-level subdomains and malformed labels', () => {
    expect(at('a.b.sogki.dev')).toBeNull();
    expect(at('-sofia.sogki.dev')).toBeNull();
    expect(at('so_fia.sogki.dev')).toBeNull();
  });

  it('does not match look-alike domains', () => {
    expect(at('sofia.notsogki.dev')).toBeNull();
    expect(at('sogki.dev.evil.com')).toBeNull();
  });

  it('uses the ?gift= param only on localhost', () => {
    expect(at('localhost', '?gift=sofia')).toBe('sofia');
    expect(at('127.0.0.1', '?gift=Sofia&k=abc')).toBe('sofia');
    expect(at('localhost', '')).toBeNull();
    expect(at('localhost', '?gift=www')).toBeNull();
    expect(at('www.sogki.dev', '?gift=sofia')).toBeNull();
  });

  it('supports name.localhost without DNS', () => {
    expect(at('sofia.localhost')).toBe('sofia');
  });

  it('returns null for preview and other hosts', () => {
    expect(at('sogki-app-new-git-main.vercel.app')).toBeNull();
    expect(at('example.com', '?gift=sofia')).toBeNull();
  });
});

describe('buildGiftLink', () => {
  it('builds a share link with and without an access code', () => {
    expect(buildGiftLink('sofia')).toBe('https://sofia.sogki.dev/');
    expect(buildGiftLink('sofia', 'xmas42')).toBe('https://sofia.sogki.dev/?k=xmas42');
    expect(buildGiftLink('sofia', '  ')).toBe('https://sofia.sogki.dev/');
  });
});
