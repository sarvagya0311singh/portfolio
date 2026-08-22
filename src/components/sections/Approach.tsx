import { aiWorkflow, principles } from '@/content/approach';
import { Section } from './Section';
import { Reveal, RevealItem } from '@/components/primitives/Reveal';

export function Approach({ index = '06' }: { index?: string } = {}) {
  return (
    <Section
      id="approach"
      index={index}
      label="How I work"
      title="AI-first, without the hand-waving."
    >
      <div className="grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <div className="space-y-5 prose-measure">
          {aiWorkflow.map((para, i) => (
            <p key={i} className="text-lead leading-relaxed text-secondary text-pretty">
              {para}
            </p>
          ))}
        </div>

        <Reveal stagger>
          <ul className="space-y-3">
            {principles.map((p, i) => (
              <RevealItem as="li" key={p.title}>
                <div className="rounded-xl border border-hairline bg-surface/40 p-5">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-muted tnum">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-semibold text-fg">{p.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">{p.body}</p>
                </div>
              </RevealItem>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
