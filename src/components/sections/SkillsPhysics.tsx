import { Section } from './Section';
import { SkillsSandbox } from '@/components/widgets/SkillsSandbox';

export function SkillsPhysics() {
  return (
    <Section
      id="skills"
      index="04"
      label="Skills"
      title="What I work with."
      intro="Drag the stack around — throw a chip, or double-click for a shockwave. On a phone or with reduced motion it settles into a plain, readable grid."
    >
      <SkillsSandbox />
    </Section>
  );
}
