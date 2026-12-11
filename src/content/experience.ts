import type { Role } from '@/types/content';

export const experience: Role[] = [
  {
    company: 'Octro Inc.',
    team: 'SGM Software',
    title: 'Senior Member of Technical Staff',
    location: 'Noida, India',
    start: '2023-06',
    end: 'present',
    summary:
      'Team lead on Lucky Time Slots, a real-time social casino game with 10K daily players. I lead six engineers across slots, app and back office, and work across the game’s backend and app.',
    highlights: [
      {
        text: 'Work across the backend and app of Lucky Time Slots, a real-time social casino game with 10K daily players, built as ~55 microservices on RabbitMQ, MongoDB, Redis, ZooKeeper and WebSockets.',
        metric: { value: '10K', label: 'daily players', note: 'Lucky Time Slots' },
        tags: ['Microservices', 'Real-time'],
      },
      {
        text: 'Lead a team of 6 across slots, app and back office. Scope features with product managers, review code, and ship releases through Jenkins.',
        metric: { value: '6', label: 'engineers led', note: 'slots · app · back office' },
        tags: ['Leadership'],
      },
      {
        text: 'Added bulk upload, file checks and live previews to the React/Redux Back Office that product managers and live-ops use to manage server config and publish assets to AWS S3. This cut manual work by 30% and support response time by 50%.',
        metric: { value: '50%', label: 'faster support response', note: 'Back Office' },
        tags: ['React', 'Redux', 'AWS S3'],
      },
      {
        text: 'Introduced role-based access control in the React Back Office using JWT permission claims, ending unrestricted production edits that had caused data inconsistencies.',
        tags: ['React', 'Security'],
      },
      {
        text: 'Developed the Free Spins feature end to end: spin reservations using conditional MongoDB updates and a session lock so spins are never double-used or lost, plus a shared JavaScript MVC module used by all 200+ slots.',
        tags: ['MongoDB', 'JavaScript'],
      },
      {
        text: 'Built the backend of Lucky Pilot, a multiplayer crash game. Rooms of up to 100 players are held in memory with a round scheduler per room, cashouts are decided by the server, live round updates go out over WebSockets, and bet history is stored in MongoDB.',
        tags: ['Node.js', 'WebSockets', 'MongoDB'],
      },
      {
        text: 'Wrote spin engines for 6 slots in Node.js on AWS Lambda, so each slot’s maths and bonus features can be shipped independently of the game server, which calls the engine on every spin.',
        tags: ['Node.js', 'AWS Lambda'],
      },
      {
        text: 'Automated crash and ANR fixing with Claude Code agents connected to Crashlytics, Play Console, Jira and GitLab, turning each production issue into a verified merge request. This helped cut the 28-day ANR rate from 0.53% to 0.39%, below Google Play’s 0.47% threshold.',
        metric: { value: '0.39%', label: '28-day ANR rate', note: 'down from 0.53%' },
        tags: ['AI agents', 'Claude Code'],
      },
      {
        text: 'Built the agents’ guardrails: a triage step that sorts server-side from app-side fixes, a build check on every ticket (grunt, ndk-build, debug APK), and a rubric for a second reviewer model.',
        tags: ['AI agents'],
      },
    ],
    stack: [
      'React',
      'Redux',
      'JavaScript',
      'Node.js',
      'MongoDB',
      'Redis',
      'RabbitMQ',
      'ZooKeeper',
      'WebSockets',
      'AWS Lambda',
      'AWS S3',
      'Jenkins',
      'Claude Code',
    ],
  },
];
