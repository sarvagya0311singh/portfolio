import { Seo } from '@/components/layout/Seo';
import { seo } from '@/content/seo';
import { profile } from '@/content/profile';
import { Section } from '@/components/sections/Section';
import { ExperienceTimeline } from '@/components/sections/ExperienceTimeline';
import { Skills } from '@/components/sections/Skills';
import { Education } from '@/components/sections/Education';
import { Approach } from '@/components/sections/Approach';
import { Container } from '@/components/primitives/Container';
import { StatusPill } from '@/components/widgets/StatusPill';

export default function About() {
  return (
    <>
      <Seo meta={seo.about} />
      <Container className="pt-20 md:pt-28">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
          {profile.role}
        </p>
        <h1
          tabIndex={-1}
          className="mt-5 max-w-[16ch] text-h1 font-semibold tracking-[-0.03em] outline-none"
        >
          {profile.seniority}.
        </h1>
        <div className="mt-6">
          <StatusPill />
        </div>
      </Container>

      <Section id="bio" index="01" label="About">
        <div className="max-w-[68ch] space-y-6">
          {profile.bioLong.map((para, i) => (
            <p key={i} className="text-lead leading-relaxed text-secondary text-pretty">
              {para}
            </p>
          ))}
        </div>
      </Section>

      <ExperienceTimeline index="02" />
      <Skills index="03" />
      <Education index="04" />
      <Approach index="05" />
    </>
  );
}
