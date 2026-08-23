import { profile } from '@/content/profile';
import { Section } from './Section';
import { ImagePlaceholder } from '@/components/primitives/ImagePlaceholder';

export function AboutSection() {
  return (
    <Section id="about" index="01" label="About" title="Who you're talking to.">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="max-w-[62ch] space-y-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">PROFILE://</p>
          {profile.bioLong.map((para, i) => (
            <p key={i} className="text-lead leading-relaxed text-secondary text-pretty">
              {para}
            </p>
          ))}
        </div>

        {/* Photo slot — swap ImagePlaceholder for <Media> once you have the image. */}
        <div className="lg:pt-9">
          <ImagePlaceholder label="IMG://PROFILE" aspect="4 / 5" />
          <p className="mt-3 font-mono text-xs text-muted">
            {profile.location} · {profile.yearsExperience}+ years
          </p>
        </div>
      </div>
    </Section>
  );
}
