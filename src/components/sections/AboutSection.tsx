import { profile } from '@/content/profile';
import { Section } from './Section';
import { Reveal, RevealItem } from '@/components/primitives/Reveal';
import { PhotoPuzzle } from '@/components/widgets/PhotoPuzzle';

/**
 * About: the bio on the left (each paragraph sharpening out of a blur), the
 * photo on the right (dealt in like a card, and playable as a sliding puzzle).
 */
export function AboutSection() {
  const [lead, ...restParas] = profile.bioLong;

  return (
    <Section id="about" index="01" label="About" ball="yellow" tone="amber">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start lg:gap-20 xl:gap-28">
        {/* Bio: the opening paragraph reads at lead size, the rest at body size. */}
        <Reveal stagger className="max-w-[62ch] lg:pt-2">
          {lead && (
            <RevealItem
              as="p"
              variant="blur"
              className="text-[clamp(1.25rem,1.05rem+0.7vw,1.625rem)] font-medium leading-[1.45] text-fg text-pretty"
            >
              {lead}
            </RevealItem>
          )}
          {restParas.map((para, i) => (
            <RevealItem
              key={i}
              as="p"
              variant="blur"
              className="mt-7 text-[1.0625rem] leading-[1.7] text-secondary text-pretty"
            >
              {para}
            </RevealItem>
          ))}
        </Reveal>

        <Reveal variant="dealRight" className="mx-auto w-full max-w-[24rem] lg:mx-0">
          <PhotoPuzzle
            src="/about/profile.jpg"
            alt={`${profile.name} standing in front of snow-capped mountains`}
            caption={`${profile.location} · ${profile.yearsExperience}+ years`}
          />
        </Reveal>
      </div>
    </Section>
  );
}
