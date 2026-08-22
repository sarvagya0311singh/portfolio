import { Head } from 'vite-react-ssg';
import type { SeoMeta } from '@/types/content';
import { absoluteUrl } from '@/content/seo';
import { profile } from '@/content/profile';

interface SeoProps {
  meta: SeoMeta;
  jsonLd?: object;
  noindex?: boolean;
}

/**
 * Per-route document head. Prerendered into the static HTML by vite-react-ssg, so
 * crawlers and link unfurlers get a real title, description, canonical and OG image.
 */
export function Seo({ meta, jsonLd, noindex }: SeoProps) {
  const canonical = absoluteUrl(meta.path);
  const ogImage = absoluteUrl(meta.ogImage);

  return (
    <Head>
      <html lang="en" />
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <link rel="canonical" href={canonical} />
      {noindex && <meta name="robots" content="noindex" />}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={profile.name} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={ogImage} />

      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Head>
  );
}
