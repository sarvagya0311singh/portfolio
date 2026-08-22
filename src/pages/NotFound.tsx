import { Seo } from '@/components/layout/Seo';
import { seo } from '@/content/seo';
import { Container } from '@/components/primitives/Container';
import { Button } from '@/components/primitives/Button';

export default function NotFound() {
  return (
    <>
      <Seo meta={seo.notFound} noindex />
      <Container className="flex min-h-[calc(100svh-4rem)] flex-col justify-center py-24">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">Error 404</p>
        <h1
          tabIndex={-1}
          className="mt-6 text-display font-semibold tracking-[-0.03em] outline-none"
        >
          This route returns undefined.
        </h1>
        <p className="mt-6 max-w-[52ch] text-lead text-secondary text-pretty">
          The page you asked for isn&apos;t here — either it moved, or it never existed and you just
          found a typo of mine. Either way, the good stuff is one click away!
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button href="/" variant="primary" size="lg">
            Back home
          </Button>
          <Button href="/work" variant="secondary" size="lg">
            See the work
          </Button>
          <Button href="/resume" variant="ghost" size="lg">
            Resume
          </Button>
        </div>
      </Container>
    </>
  );
}
