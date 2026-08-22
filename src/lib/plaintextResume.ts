import type { Education, Profile, Project, Role, SkillGroup } from '@/types/content';
import { formatDuration, formatMonthYear } from './format';

export interface ResumeData {
  profile: Profile;
  experience: Role[];
  projects: Project[];
  skills: SkillGroup[];
  education: Education[];
}

/**
 * ATS-friendly plain-text resume, generated from the same content model as the
 * rendered page. No glyphs, no columns, no box-drawing — just clean text a
 * recruiter's parser can read. `now` is injectable for deterministic tests.
 */
export function buildPlainTextResume(data: ResumeData, now = new Date()): string {
  const { profile, experience, projects, skills, education } = data;
  const lines: string[] = [];
  const rule = () => lines.push('='.repeat(60));

  lines.push(profile.name.toUpperCase());
  lines.push(profile.role);
  const contact = [profile.location, profile.email, profile.phone].filter(Boolean).join(' | ');
  lines.push(contact);
  for (const s of profile.socials) lines.push(`${s.label}: ${s.href}`);
  lines.push('');

  rule();
  lines.push('SUMMARY');
  rule();
  lines.push(profile.bioShort);
  lines.push('');

  rule();
  lines.push('EXPERIENCE');
  rule();
  for (const role of experience) {
    const dates = `${formatMonthYear(role.start)} - ${formatMonthYear(role.end)} (${formatDuration(
      role.start,
      role.end,
      now
    )})`;
    lines.push(`${role.title}, ${role.company}${role.team ? ` [${role.team}]` : ''}`);
    lines.push(`${role.location} | ${dates}`);
    if (role.summary) lines.push(role.summary);
    for (const h of role.highlights) {
      lines.push(`- ${h.text}`);
    }
    lines.push(`Stack: ${role.stack.join(', ')}`);
    lines.push('');
  }

  rule();
  lines.push('PROJECTS');
  rule();
  for (const p of projects) {
    lines.push(`${p.title} (${p.year}) - ${p.tagline}`);
    lines.push(`Role: ${p.role}`);
    if (p.metrics.length > 0) {
      lines.push(`Impact: ${p.metrics.map((m) => `${m.value} ${m.label}`).join('; ')}`);
    }
    lines.push(`Stack: ${p.stack.join(', ')}`);
    for (const link of p.links) lines.push(`${link.label}: ${link.href}`);
    lines.push('');
  }

  rule();
  lines.push('SKILLS');
  rule();
  for (const group of skills) {
    lines.push(`${group.name}: ${group.items.map((i) => i.name).join(', ')}`);
  }
  lines.push('');

  rule();
  lines.push('EDUCATION');
  rule();
  for (const e of education) {
    lines.push(`${e.degree}, ${e.institution}`);
    lines.push(`${e.location} | ${e.start} - ${e.end}${e.score ? ` | ${e.score}` : ''}`);
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
