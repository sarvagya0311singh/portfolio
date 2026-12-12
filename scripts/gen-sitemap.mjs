// Postbuild: generate dist/sitemap.xml and dist/robots.txt from the route list.
import { writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(__dirname, '../dist');

// Blank or bare "/" values fall back to the real origin (see src/content/seo.ts).
const SITE_URL =
  (process.env.VITE_SITE_URL || '').replace(/\/+$/, '') || 'https://sarvagyasingh.vercel.app';

// Derive routes from the prerendered output: every dir/index.html + top-level *.html.
async function discoverRoutes() {
  const routes = new Set(['/']);
  async function walk(dir, base) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const e of entries) {
      if (e.isDirectory()) {
        if (['assets', 'og', 'fonts', '.vite', '.vite-react-ssg-temp'].includes(e.name)) continue;
        await walk(resolve(dir, e.name), `${base}/${e.name}`);
      } else if (e.name === 'index.html' && base) {
        routes.add(base);
      } else if (e.name.endsWith('.html') && e.name !== 'index.html') {
        const r = `${base}/${e.name.replace(/\.html$/, '')}`;
        if (!r.includes('404')) routes.add(r);
      }
    }
  }
  try {
    await walk(DIST, '');
  } catch {
    /* fall through to defaults */
  }
  return [...routes];
}

async function main() {
  const routes = await discoverRoutes();
  const now = new Date().toISOString().slice(0, 10);
  const urls = routes
    .filter((r) => !r.includes('404') && !r.includes('*'))
    .sort()
    .map(
      (r) =>
        `  <url><loc>${SITE_URL}${r === '/' ? '' : r}</loc><lastmod>${now}</lastmod>` +
        `<priority>${r === '/' ? '1.0' : '0.7'}</priority></url>`
    )
    .join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

  try {
    await writeFile(resolve(DIST, 'sitemap.xml'), sitemap);
    await writeFile(resolve(DIST, 'robots.txt'), robots);
    console.log(
      `[gen-sitemap] wrote sitemap (${routes.length} routes) + robots.txt for ${SITE_URL}`
    );
  } catch (err) {
    console.warn('[gen-sitemap] could not write (is dist/ present?):', String(err));
  }
}

main();
