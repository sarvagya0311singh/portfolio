import { profile } from '@/content/profile';
import { Section } from './Section';
import { Media } from '@/components/primitives/Media';

export function AboutSection() {
  const [lead, ...restParas] = profile.bioLong;

  return (
    <Section id="about" index="01" label="About" ball="yellow">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start lg:gap-20 xl:gap-28">
        {/* Bio: the opening paragraph reads at lead size, the rest at body size. */}
        <div className="max-w-[62ch] lg:pt-2">
          {lead && (
            <p className="text-[clamp(1.25rem,1.05rem+0.7vw,1.625rem)] font-medium leading-[1.45] text-fg text-pretty">
              {lead}
            </p>
          )}
          {restParas.map((para, i) => (
            <p key={i} className="mt-7 text-[1.0625rem] leading-[1.7] text-secondary text-pretty">
              {para}
            </p>
          ))}
        </div>

        {/* Photo, mounted on an ivory card like a print pinned up in the hall. */}
        <figure className="mx-auto w-full max-w-[24rem] lg:mx-0 lg:-rotate-[1.5deg]">
          <div className="rounded-[6px] bg-ivory p-2.5 pb-3 shadow-[0_18px_40px_-18px_rgb(0_0_0_/_0.7),0_2px_6px_rgb(0_0_0_/_0.35)]">
            <Media
              src="/about/profile.jpg"
              alt={`${profile.name} standing in front of snow-capped mountains`}
              aspectRatio="4 / 5"
              className="rounded-[3px]"
            />
          </div>
          <figcaption className="mt-4 font-mono text-xs text-muted tnum">
            {profile.location} · {profile.yearsExperience}+ years
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
