/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import type { Plugin } from 'vite';

/**
 * Clean-URL resolution for `vite preview`, matching how Vercel/Netlify/Pages serve
 * the nested output: an extensionless path like /work resolves to /work/index.html
 * instead of SPA-falling-back to the root index.html (which would serve the wrong
 * prerendered HTML and cause a hydration mismatch). Preview only — no dev/build effect.
 */
function previewCleanUrls(): Plugin {
  return {
    name: 'preview-clean-urls',
    configurePreviewServer(server) {
      // Register before Vite's own middlewares so the rewrite wins over SPA fallback.
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? '/';
        const [pathname] = url.split('?');
        if (pathname && pathname !== '/' && !pathname.includes('.') && !pathname.endsWith('/')) {
          const candidate = fileURLToPath(new URL(`./dist${pathname}/index.html`, import.meta.url));
          if (existsSync(candidate)) req.url = `${pathname}/index.html${url.slice(pathname.length)}`;
        }
        next();
      });
    },
  };
}

function gitSha(): string {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'local';
  }
}

const analyze = process.env.ANALYZE === 'true';

export default defineConfig({
  // Override for GitHub Pages *project* sites (served from /<repo>/): set VITE_BASE=/<repo>/.
  base: process.env.VITE_BASE || '/',
  // Nested output (work/index.html) so clean URLs work on Vercel, Netlify AND GitHub Pages
  // without host-specific rewrites.
  ssgOptions: {
    dirStyle: 'nested',
    formatting: 'minify',
  },
  plugins: [
    react(),
    tailwindcss(),
    previewCleanUrls(),
    ...(analyze
      ? [
          visualizer({
            filename: 'dist/stats.html',
            gzipSize: true,
            brotliSize: true,
          }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    __GIT_SHA__: JSON.stringify(gitSha()),
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ['motion/react'],
        },
      },
    },
  },
  ssr: {
    noExternal: ['motion'],
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    css: false,
  },
});
