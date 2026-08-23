import { profile } from '@/content/profile';
import { Section } from './Section';
import { ImagePlaceholder } from '@/components/primitives/ImagePlaceholder';

export function AboutSection() {
  return (
    <Section id="about" index="01" label="About">
      <div className="mx-auto grid max-w-[56rem] gap-8 lg:grid-cols-[minmax(0,34rem)_18rem] lg:gap-12">
        {/* Bio card */}
        <div className="relative overflow-hidden rounded-2xl border border-hairline bg-surface/60 p-5 shadow-[var(--shadow)] md:p-6">
          {/* accent corner tick */}
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 h-8 w-8 border-l-2 border-t-2 border-accent/50"
          />
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-muted">
            PROFILE://
          </p>
          <div className="mt-4 space-y-4">
            {profile.bioLong.map((para, i) => (
              <p key={i} className="text-[0.9375rem] leading-relaxed text-secondary text-pretty">
                {para}
              </p>
            ))}
          </div>
        </div>

        {/* Photo slot — swap ImagePlaceholder for <Media> once you have the image. */}
        <div>
          <ImagePlaceholder label="IMG://PROFILE" aspect="4 / 5" />
          <p className="mt-3 font-mono text-xs text-muted">
            {profile.location} · {profile.yearsExperience}+ years
          </p>
        </div>
      </div>
    </Section>
  );
}
