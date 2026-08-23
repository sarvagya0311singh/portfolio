import { Section } from './Section';
import { SkillsSandbox } from '@/components/widgets/SkillsSandbox';

export function SkillsPhysics() {
  return (
    <Section
      id="skills"
      index="04"
      label="Skills"
      title={
        <span className="font-serif text-[1.15em] italic tracking-normal">What I work with.</span>
      }
      intro="These are the tools I reach for, dropped into a small physics playground. Grab any chip and fling it — the pills collide, tumble and settle under gravity, and a double-click sends a shockwave that scatters the whole pile. Use the filters to narrow to just the frontend, backend, cloud or tooling stack. On a phone, with a coarse pointer, or when you've asked for reduced motion, the physics steps aside and the exact same chips lay out as a plain, readable grid — nothing here lives only inside the animation."
    >
      <SkillsSandbox />
    </Section>
  );
}
