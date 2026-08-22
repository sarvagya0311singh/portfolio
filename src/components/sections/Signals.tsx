import { Section } from './Section';
import { GitHubActivity } from '@/components/widgets/GitHubActivity';

export function Signals() {
  return (
    <Section
      id="signals"
      index="07"
      label="Live signals"
      title="What I've been pushing lately."
      intro="Pulled from the GitHub API at build time, refreshed live in your browser when it can be. If it's quiet here, I've been heads-down on things that don't live in public repos."
    >
      <GitHubActivity />
    </Section>
  );
}
