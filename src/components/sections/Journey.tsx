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
      ball="green"
      tone="baize"
      title="How I got here — and where it's still going."
    >
      <JourneyTimeline />

      {/* Closing statement: set as a pull quote, not a boxed card. */}
      <Reveal variant="blur">
        <blockquote className="mx-auto mt-20 max-w-3xl border-t border-hairline pt-10 md:mt-28">
          <p className="text-[clamp(1.25rem,1.05rem+0.9vw,1.875rem)] font-medium leading-[1.4] text-fg text-pretty">
            {journeyIntro}
          </p>
        </blockquote>
      </Reveal>
    </Section>
  );
}
