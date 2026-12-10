// Build-time OG image generation (1200x630) + apple-touch-icon, rendered from
// hand-written SVG via @resvg/resvg-js using system fonts. Resilient: on any
// failure it warns and exits 0 so the build never breaks over social images.
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OG_DIR = resolve(__dirname, '../public/og');
const PUB_DIR = resolve(__dirname, '../public');

const NAME = 'Sarvagya Singh';
const ROLE = 'Frontend-leaning Full Stack Engineer';

// Kept in sync with src/content/projects.ts (build tooling; not imported to avoid a TS loader).
const PROJECTS = [
  { slug: 'royal-fortune-slots', title: 'Royal Fortune Slots', metric: 'Slot platform · PixiJS · Node · AWS Lambda' },
  { slug: 'wanderplot', title: 'WanderPlot', metric: 'Grounded, no hallucinations' },
];

const PAGES = [
  { name: 'home', title: NAME, sub: ROLE, tag: 'Portfolio' },
  { name: 'work', title: 'Selected Work', sub: NAME, tag: 'Work' },
  { name: 'about', title: 'About', sub: NAME, tag: 'About' },
  { name: 'resume', title: 'Resume', sub: NAME, tag: 'Resume' },
];

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(text, max) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max) {
      if (line) lines.push(line.trim());
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line.trim());
  return lines.slice(0, 3);
}

function ogSvg({ title, sub, tag }) {
  const titleLines = wrap(title, 22);
  const titleTspans = titleLines
    .map((l, i) => `<tspan x="80" dy="${i === 0 ? 0 : 92}">${esc(l)}</tspan>`)
    .join('');
  return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="lamp" cx="62%" cy="30%" r="75%"><stop offset="0" stop-color="#2a8560"/><stop offset=".3" stop-color="#1a6f4d"/><stop offset=".65" stop-color="#11533a"/><stop offset="1" stop-color="#0b3d2a"/></radialGradient></defs>
  <rect width="1200" height="630" fill="url(#lamp)"/>
  <rect x="0" y="616" width="1200" height="14" fill="#3b1e12"/>
  <text x="80" y="120" font-family="JetBrains Mono, Menlo, monospace" font-size="26" letter-spacing="4" fill="#e6eadb">${esc(
    tag.toUpperCase()
  )}</text>
  <text x="80" y="300" font-family="Arial Narrow, Arial, sans-serif" font-size="80" font-weight="700" fill="#F4EDDA">${titleTspans}</text>
  <text x="80" y="560" font-family="Arial, sans-serif" font-size="30" fill="#e6eadb">${esc(sub)}</text>
  <circle cx="1090" cy="551" r="14" fill="#f3c13a"/>
  <text x="1110" y="560" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="24" fill="#6E6E73"></text>
</svg>`;
}

function iconSvg() {
  return `<svg width="180" height="180" viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
  <rect width="180" height="180" rx="40" fill="#11533a"/>
  <text x="90" y="118" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-size="86" font-weight="700" fill="#F4EDDA">SS</text>
</svg>`;
}

async function main() {
  let Resvg;
  try {
    ({ Resvg } = await import('@resvg/resvg-js'));
  } catch (err) {
    console.warn('[generate-og] @resvg/resvg-js unavailable, skipping OG images:', String(err));
    return;
  }

  await mkdir(OG_DIR, { recursive: true });

  const render = (svg, width = 1200) => {
    const r = new Resvg(svg, {
      fitTo: { mode: 'width', value: width },
      font: { loadSystemFonts: true, defaultFontFamily: 'Arial' },
    });
    return r.render().asPng();
  };

  try {
    for (const p of PAGES) {
      await writeFile(resolve(OG_DIR, `${p.name}.png`), render(ogSvg(p)));
    }
    for (const p of PROJECTS) {
      await writeFile(
        resolve(OG_DIR, `${p.slug}.png`),
        render(ogSvg({ title: p.title, sub: `${p.metric} · ${NAME}`, tag: 'Case study' }))
      );
    }
    await writeFile(resolve(PUB_DIR, 'apple-touch-icon.png'), render(iconSvg(), 180));
    console.log(`[generate-og] wrote ${PAGES.length + PROJECTS.length} OG images + apple-touch-icon.`);
  } catch (err) {
    console.warn('[generate-og] render failed, continuing:', String(err));
  }
}

main().catch((err) => {
  console.warn('[generate-og] fatal, continuing:', String(err));
  process.exit(0);
});
