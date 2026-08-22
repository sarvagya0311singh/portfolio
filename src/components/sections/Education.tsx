import { education } from '@/content/education';
import { Section } from './Section';

export function Education({ index = '04' }: { index?: string } = {}) {
  return (
    <Section id="education" index={index} label="Education" title="Where the fundamentals came from.">
      <ul className="space-y-6">
        {education.map((e) => (
          <li
            key={e.institution}
            className="flex flex-col gap-2 border-t border-hairline pt-6 md:flex-row md:items-baseline md:justify-between"
          >
            <div>
              <h3 className="text-h3 font-semibold text-fg">{e.institution}</h3>
              <p className="mt-1 text-secondary">{e.degree}</p>
              {e.notes?.map((n) => (
                <p key={n} className="font-mono text-xs text-muted">
                  {n}
                </p>
              ))}
            </div>
            <div className="font-mono text-xs text-muted tnum md:text-right">
              <p>
                {e.start} — {e.end}
              </p>
              <p>{e.location}</p>
              {e.score && <p className="text-secondary">{e.score}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
