import type { RouteRecord } from 'vite-react-ssg';
import { Shell } from '@/components/layout/Shell';
import Home from '@/pages/Home';
import CaseStudy from '@/pages/CaseStudy';
import Resume from '@/pages/Resume';
import NotFound from '@/pages/NotFound';
import { projects } from '@/content/projects';

/*
  Single-page scroll home (Hero · About · Journey · Projects · Skills · Connect),
  plus a prerendered "open case" page per project and a print-ready resume. Pages
  are imported eagerly — a lazy route makes React flash a Suspense fallback during
  hydration on the prerendered HTML, causing a layout shift. They're small.
*/
export const routes: RouteRecord[] = [
  {
    path: '/',
    element: <Shell />,
    entry: 'src/components/layout/Shell.tsx',
    children: [
      { index: true, Component: Home },
      {
        path: 'work/:slug',
        Component: CaseStudy,
        getStaticPaths: () => projects.map((p) => `work/${p.slug}`),
      },
      { path: 'resume', Component: Resume },
      { path: '404', Component: NotFound },
      { path: '*', Component: NotFound },
    ],
  },
];
