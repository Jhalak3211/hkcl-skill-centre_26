// Runs automatically before `npm run build` (see "prebuild" in package.json).
// Writes public/robots.txt and (when a real production URL is configured)
// public/sitemap.xml from siteConfig + courses. Never emits example.com URLs.
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { siteConfig } from '../src/data/siteConfig.js';
import { courses } from '../src/data/courses.js';

function normalizeSiteUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/$/, '');
  if (!trimmed || trimmed.toLowerCase().includes('example.com')) return '';
  return trimmed;
}

const base =
  normalizeSiteUrl(process.env.VITE_SITE_URL) ||
  normalizeSiteUrl(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : ''
  ) ||
  normalizeSiteUrl(siteConfig.siteUrl);

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const sitemapPath = publicDir + 'sitemap.xml';
const robotsPath = publicDir + 'robots.txt';

if (!base) {
  console.warn(
    '\n[seo] No production site URL configured (VITE_SITE_URL / VERCEL_PROJECT_PRODUCTION_URL / siteConfig.siteUrl).\n' +
      '[seo] Skipping sitemap.xml generation to avoid emitting placeholder or invalid URLs.\n'
  );
  // Remove any stale placeholder sitemap containing example.com
  if (existsSync(sitemapPath) && readFileSync(sitemapPath, 'utf8').toLowerCase().includes('example.com')) {
    unlinkSync(sitemapPath);
    console.log('[seo] Removed stale placeholder public/sitemap.xml (contained example.com).');
  }
  const robots = 'User-agent: *\nAllow: /\n';
  writeFileSync(robotsPath, robots);
  console.log('[seo] Wrote robots.txt (without Sitemap URL until production domain is set).');
} else {
  const paths = [
    '/',
    '/about',
    '/gallery',
    '/courses',
    '/typing-test',
    '/contact',
    ...courses.filter((c) => c.published !== false).map((c) => `/courses/${c.slug}`),
  ];

  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((p) => `  <url><loc>${base}${p === '/' ? '/' : p}</loc></url>`).join('\n') +
    '\n</urlset>\n';

  const robots = `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`;

  writeFileSync(sitemapPath, sitemap);
  writeFileSync(robotsPath, robots);
  console.log(`[seo] Wrote sitemap.xml (${paths.length} URLs) and robots.txt for ${base}`);
}
