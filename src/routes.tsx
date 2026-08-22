import type { RouteRecord } from 'vite-react-ssg';
import { Shell } from '@/components/layout/Shell';
import Home from '@/pages/Home';
import Work from '@/pages/Work';
import CaseStudy from '@/pages/CaseStudy';
import About from '@/pages/About';
import Resume from '@/pages/Resume';
import NotFound from '@/pages/NotFound';
import { projects } from '@/content/projects';

/*
  Pages are imported eagerly rather than via React.lazy. With prerendered SSG, a
  lazy route makes React briefly show a Suspense fallback during hydration —
  replacing the already-painted static content and causing a large layout shift.
  The pages are only a few KB each, so folding them into the main chunk costs
  almost nothing and keeps CLS at zero. Framer Motion is still split into its own
  chunk (see vite.config manualChunks) and loaded via LazyMotion.
*/
export const routes: RouteRecord[] = [
  {
    path: '/',
    element: <Shell />,
    entry: 'src/components/layout/Shell.tsx',
    children: [
      { index: true, Component: Home },
      { path: 'work', Component: Work },
      {
        path: 'work/:slug',
        Component: CaseStudy,
        getStaticPaths: () => projects.map((p) => `work/${p.slug}`),
      },
      { path: 'about', Component: About },
      { path: 'resume', Component: Resume },
      { path: '404', Component: NotFound },
      { path: '*', Component: NotFound },
    ],
  },
];
