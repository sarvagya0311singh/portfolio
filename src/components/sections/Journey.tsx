import { journeyIntro } from '@/content/journey';
import { Section } from './Section';
import { JourneyTimeline } from './JourneyTimeline';
import { Reveal } from '@/components/primitives/Reveal';

export function Journey() {
  return (
    <Section
      id="journey"
      index="02"
      label="My Journey"
      title={
        <span className="font-serif text-[1.15em] italic tracking-normal">
          How I got here — and where it&apos;s still going.
        </span>
      }
    >
      <JourneyTimeline />

      {/* Closing statement — highlighted box, centered, outside the timeline. */}
      <Reveal>
        <div className="relative mx-auto mt-16 max-w-2xl overflow-hidden rounded-2xl border border-hairline bg-surface/60 p-6 text-center shadow-[var(--shadow)] md:mt-20 md:p-8">
          <p className="mx-auto max-w-[60ch] text-lead leading-relaxed text-secondary text-pretty">
            {journeyIntro}
          </p>
        </div>
      </Reveal>
    </Section>
  );
}
