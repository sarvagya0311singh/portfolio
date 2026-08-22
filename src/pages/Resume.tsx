import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/layout/Seo';
import { seo } from '@/content/seo';
import { profile } from '@/content/profile';
import { experience } from '@/content/experience';
import { projects } from '@/content/projects';
import { skills } from '@/content/skills';
import { education } from '@/content/education';
import { Container } from '@/components/primitives/Container';
import { Button } from '@/components/primitives/Button';
import { Download, Printer, Copy, Check } from '@/components/icons';
import { useClipboard } from '@/hooks/useClipboard';
import { buildPlainTextResume } from '@/lib/plaintextResume';
import { formatDuration, formatMonthYear } from '@/lib/format';

export default function Resume() {
  const [params] = useSearchParams();
  const printPreview = params.get('print') === '1';
  const { state, copy } = useClipboard();

  useEffect(() => {
    const root = document.documentElement;
    if (printPreview) root.setAttribute('data-print-preview', 'true');
    return () => root.removeAttribute('data-print-preview');
  }, [printPreview]);

  const plain = () =>
    buildPlainTextResume({ profile, experience, projects, skills, education });

  return (
    <>
      <Seo meta={seo.resume} />

      <Container className="py-16 md:py-20">
        {/* Toolbar — hidden in print. */}
        <div
          data-print-hide
          className="mb-10 flex flex-wrap items-center gap-2 border-b border-hairline pb-6"
        >
          <Button href={profile.resumePdf} external variant="primary" size="sm" iconLeft={<Download />}>
            Download PDF
          </Button>
          <Button variant="secondary" size="sm" iconLeft={<Printer />} onClick={() => window.print()}>
            Print
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconLeft={state === 'copied' ? <Check /> : <Copy />}
            onClick={() => void copy(plain())}
          >
            {state === 'copied' ? 'Copied plain text' : 'Copy as plain text'}
          </Button>
          <span aria-live="polite" className="sr-only">
            {state === 'copied' ? 'Plain-text resume copied to clipboard' : ''}
          </span>
        </div>

        <article className="mx-auto max-w-[52rem]">
          {/* Header */}
          <header data-print-block className="border-b border-hairline pb-6">
            <h1 tabIndex={-1} className="text-h1 font-semibold tracking-[-0.03em] outline-none">
              {profile.name}
            </h1>
            <p className="mt-2 text-lead text-secondary">{profile.role}</p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted">
              <span>{profile.location}</span>
              <a href={`mailto:${profile.email}`} className="hover:text-accent">
                {profile.email}
              </a>
              {profile.phone && <span>{profile.phone}</span>}
              {profile.socials.map((s) => (
                <a key={s.label} href={s.href} className="hover:text-accent">
                  {s.label}
                </a>
              ))}
            </p>
          </header>

          <ResumeSection title="Summary">
            <p className="max-w-[68ch] leading-relaxed text-secondary">{profile.bioShort}</p>
          </ResumeSection>

          <ResumeSection title="Experience">
            <div className="space-y-8">
              {experience.map((role) => (
                <div key={`${role.company}-${role.start}`} data-print-block>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-semibold text-fg">
                      {role.title} · {role.company}
                      {role.team && <span className="text-muted"> [{role.team}]</span>}
                    </h3>
                    <span className="font-mono text-xs text-muted tnum">
                      {formatMonthYear(role.start)} — {formatMonthYear(role.end)} (
                      {formatDuration(role.start, role.end)})
                    </span>
                  </div>
                  <p className="font-mono text-xs text-muted">{role.location}</p>
                  <ul className="mt-3 space-y-1.5">
                    {role.highlights.map((h, i) => (
                      <li key={i} className="flex gap-2 leading-relaxed text-secondary">
                        <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        <span className="max-w-[64ch]">{h.text}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 font-mono text-xs text-muted">{role.stack.join(' · ')}</p>
                </div>
              ))}
            </div>
          </ResumeSection>

          <ResumeSection title="Selected projects">
            <div className="space-y-6">
              {projects.map((p) => (
                <div key={p.slug} data-print-block>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-semibold text-fg">{p.title}</h3>
                    <span className="font-mono text-xs text-muted tnum">{p.year}</span>
                  </div>
                  <p className="text-secondary">{p.tagline}</p>
                  {p.metrics.length > 0 && (
                    <p className="mt-1 font-mono text-xs text-accent">
                      {p.metrics.map((m) => `${m.value} ${m.label}`).join('  ·  ')}
                    </p>
                  )}
                  <p className="mt-1 font-mono text-xs text-muted">{p.stack.join(' · ')}</p>
                  {p.links.map((l) => (
                    <a key={l.href} href={l.href} className="font-mono text-xs text-secondary hover:text-accent">
                      {l.href}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </ResumeSection>

          <ResumeSection title="Skills">
            <dl className="space-y-2">
              {skills.map((g) => (
                <div key={g.name} data-print-block className="flex flex-col gap-1 sm:flex-row sm:gap-4">
                  <dt className="w-40 shrink-0 font-mono text-xs uppercase tracking-wide text-muted">
                    {g.name}
                  </dt>
                  <dd className="text-secondary">{g.items.map((i) => i.name).join(', ')}</dd>
                </div>
              ))}
            </dl>
          </ResumeSection>

          <ResumeSection title="Education">
            {education.map((e) => (
              <div key={e.institution} data-print-block className="flex flex-wrap items-baseline justify-between gap-x-4">
                <div>
                  <h3 className="font-semibold text-fg">{e.institution}</h3>
                  <p className="text-secondary">{e.degree}</p>
                </div>
                <span className="font-mono text-xs text-muted tnum">
                  {e.start} — {e.end}
                  {e.score ? ` · ${e.score}` : ''}
                </span>
              </div>
            ))}
          </ResumeSection>
        </article>
      </Container>
    </>
  );
}

function ResumeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted">{title}</h2>
      {children}
    </section>
  );
}
