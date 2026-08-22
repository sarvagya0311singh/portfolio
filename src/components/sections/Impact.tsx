import { impactMetrics } from '@/content/approach';
import { Section } from './Section';
import { CountUp } from '@/components/widgets/CountUp';
import { RevealItem, Reveal } from '@/components/primitives/Reveal';

export function Impact() {
  return (
    <Section id="impact" index="03" label="Impact" title="Numbers, and what they're attached to.">
      <Reveal stagger>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {impactMetrics.map((m) => (
            <RevealItem as="li" key={`${m.value}-${m.label}`}>
              <div className="text-[clamp(2.75rem,1.5rem+4vw,4.5rem)] font-semibold leading-none tracking-[-0.03em] text-fg tnum">
                <CountUp value={m.value} />
              </div>
              <div className="mt-3 font-mono text-sm text-secondary">{m.label}</div>
              {m.note && <div className="mt-1 font-mono text-xs text-muted">{m.note}</div>}
            </RevealItem>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
