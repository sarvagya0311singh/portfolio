// Postbuild: guarantee <meta charset> is the very first thing in <head>.
// vite-react-ssg's head manager (react-helmet) injects its tags at the start of
// <head>, which pushes the template's charset past the 1024-byte limit browsers and
// Lighthouse enforce. We hoist it back to the front of every prerendered page.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(__dirname, '../dist');

async function htmlFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

async function main() {
  let files;
  try {
    files = await htmlFiles(DIST);
  } catch {
    console.warn('[fix-head] dist/ not found, skipping.');
    return;
  }
  let fixed = 0;
  for (const file of files) {
    let html = await readFile(file, 'utf8');
    // Drop any existing charset meta, then insert one right after <head>.
    const without = html.replace(/<meta[^>]*charset[^>]*>/gi, '');
    const next = without.replace(/<head>/i, '<head><meta charset="utf-8">');
    if (next !== html) {
      await writeFile(file, next);
      fixed += 1;
    }
  }
  console.log(`[fix-head] ensured charset-first in ${fixed} file(s).`);
}

main();
