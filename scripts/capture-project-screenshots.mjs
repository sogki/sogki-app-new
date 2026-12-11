/**
 * Capture public project demo pages and set them as portfolio hero images.
 *
 * Usage:
 *   npm run screenshots
 *   npm run screenshots -- --slug=cipher-security
 *   npm run screenshots -- --missing
 *   npm run screenshots -- --include-offline
 *
 * Auth: uses ADMIN_DEV_TOKEN / VITE_ADMIN_DEV_TOKEN from .env (localhost admin bypass).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'tmp', 'project-screenshots');

const SUPABASE_URL = 'https://vwdrdqkzjkfdmycomfvf.supabase.co';
const ADMIN_API = `${SUPABASE_URL}/functions/v1/admin-api`;
const SKIP_STATUSES = new Set(['offline', 'ceased']);

function loadEnvFile() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function parseArgs(argv) {
  const flags = {
    slug: null,
    missing: false,
    includeOffline: false,
    dryRun: false,
  };
  for (const arg of argv) {
    if (arg === '--missing') flags.missing = true;
    else if (arg === '--include-offline') flags.includeOffline = true;
    else if (arg === '--dry-run') flags.dryRun = true;
    else if (arg.startsWith('--slug=')) flags.slug = arg.slice('--slug='.length).trim();
  }
  return flags;
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function adminFetch(token, pathname, { method = 'GET', body, formData } = {}) {
  const headers = {
    Authorization: `Bearer ${token}`,
    Origin: 'http://localhost:5173',
  };
  /** @type {RequestInit} */
  const init = { method, headers };
  if (formData) {
    init.body = formData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const res = await fetch(`${ADMIN_API}/${pathname.replace(/^\//, '')}`, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `HTTP ${res.status}`);
  }
  return data;
}

async function capturePage(browser, url, filePath) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await new Promise((resolve) => setTimeout(resolve, 2500));
    // Dismiss common cookie/consent banners if present
    for (const label of ['Accept', 'Agree', 'Got it', 'OK', 'Close']) {
      const btn = page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).first();
      if (await btn.isVisible().catch(() => false)) {
        await btn.click({ timeout: 1000 }).catch(() => {});
        break;
      }
    }
    await page.screenshot({ path: filePath, type: 'png', fullPage: false });
  } finally {
    await page.close();
  }
}

async function uploadPreview(token, filePath, project) {
  const bytes = fs.readFileSync(filePath);
  const filename = `${slugify(project.slug || project.title)}-hero.png`;
  const blob = new Blob([bytes], { type: 'image/png' });

  // Prefer dedicated preview endpoint (assets/project-previews) when deployed.
  try {
    const form = new FormData();
    form.append('file', blob, filename);
    form.append('project_id', project.id);
    if (project.slug) form.append('project_slug', project.slug);
    form.append('alt', `${project.title} screenshot`);
    const uploaded = await adminFetch(token, 'projects/preview-upload', {
      method: 'POST',
      formData: form,
    });
    if (uploaded?.url) return uploaded.url;
  } catch {
    // Fall back to blog upload + project patch (works without redeploying admin-api).
  }

  const form = new FormData();
  form.append('file', blob, filename);
  form.append('alt', `${project.title} screenshot`);

  const uploaded = await adminFetch(token, 'blogs/upload', { method: 'POST', formData: form });
  if (!uploaded?.url) throw new Error('Upload returned no URL');

  await adminFetch(token, `projects/${project.id}`, {
    method: 'PATCH',
    body: {
      hero_image_url: uploaded.url,
      screenshots: [uploaded.url],
    },
  });

  return uploaded.url;
}

async function main() {
  loadEnvFile();
  const flags = parseArgs(process.argv.slice(2));
  const token = process.env.ADMIN_DEV_TOKEN || process.env.VITE_ADMIN_DEV_TOKEN;
  if (!token || token.length < 32 || token === 'REPLACE_ME') {
    console.error('Missing ADMIN_DEV_TOKEN / VITE_ADMIN_DEV_TOKEN in .env');
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const projects = await adminFetch(token, 'projects');
  if (!Array.isArray(projects)) {
    throw new Error('Unexpected projects response');
  }

  const targets = projects.filter((project) => {
    if (!project.demo) return false;
    if (flags.slug) {
      const needle = flags.slug.toLowerCase();
      return (
        (project.slug || '').toLowerCase() === needle ||
        (project.title || '').toLowerCase().includes(needle)
      );
    }
    if (!flags.includeOffline && SKIP_STATUSES.has(project.status)) return false;
    if (flags.missing && project.hero_image_url) return false;
    return true;
  });

  if (targets.length === 0) {
    console.log('No matching projects to capture.');
    return;
  }

  console.log(`Capturing ${targets.length} project(s)…`);
  const browser = await chromium.launch({ headless: true });

  const results = [];
  try {
    for (const project of targets) {
      const key = slugify(project.slug || project.title) || project.id;
      const filePath = path.join(OUT_DIR, `${key}.png`);
      process.stdout.write(`• ${project.title} (${project.demo}) … `);
      try {
        await capturePage(browser, project.demo, filePath);
        if (flags.dryRun) {
          console.log(`saved ${filePath} (dry-run, not uploaded)`);
          results.push({ title: project.title, ok: true, dryRun: true, filePath });
          continue;
        }
        const url = await uploadPreview(token, filePath, project);
        console.log('updated');
        results.push({ title: project.title, ok: true, url });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.log(`FAILED (${message})`);
        results.push({ title: project.title, ok: false, error: message });
      }
    }
  } finally {
    await browser.close();
  }

  const failed = results.filter((r) => !r.ok);
  console.log('');
  console.log(`Done. ${results.length - failed.length}/${results.length} succeeded.`);
  if (failed.length) {
    console.log('Failures:');
    for (const item of failed) console.log(`  - ${item.title}: ${item.error}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
