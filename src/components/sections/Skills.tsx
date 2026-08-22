import { skills } from '@/content/skills';
import { Section } from './Section';
import { cn } from '@/lib/cn';
import type { SkillLevel } from '@/types/content';

const LEVEL_LABEL: Record<SkillLevel, string> = {
  core: 'core',
  working: 'working',
  familiar: 'familiar',
};

export function Skills({ index = '05' }: { index?: string } = {}) {
  return (
    <Section
      id="skills"
      index={index}
      label="Skills"
      title="The tools, grouped honestly."
      intro="No percentage bars — nobody believes 'React 92%'. A filled dot means it's core, hollow means I'm still growing into it."
    >
      <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((group) => (
          <div key={group.name}>
            <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted">
              {group.name}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-2.5 py-1 text-sm text-secondary"
                >
                  {item.level && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-1.5 w-1.5 rounded-full border',
                        item.level === 'core'
                          ? 'border-accent bg-accent'
                          : item.level === 'working'
                            ? 'border-accent bg-[color-mix(in_srgb,var(--color-accent)_40%,transparent)]'
                            : 'border-hairline-strong bg-transparent'
                      )}
                    />
                  )}
                  <span className={cn(item.level === 'core' && 'text-fg')}>{item.name}</span>
                  {item.level && (
                    <span className="sr-only"> — {LEVEL_LABEL[item.level]}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
