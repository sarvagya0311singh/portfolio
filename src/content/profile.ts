import type { Profile } from '@/types/content';

export const profile: Profile = {
  name: 'Sarvagya Singh',
  shortName: 'SS',
  role: 'Full Stack Engineer × Game Developer',
  coordinates: '28.5355° N · 77.3910° E',
  timezoneLabel: 'IST · UTC+5:30',
  seniority: 'Senior Member of Technical Staff · Team Lead',
  location: 'Noida, India',
  timezone: 'Asia/Kolkata',
  yearsExperience: 3,
  availability: 'selective',
  headline: 'I lead a team of six and ship the features that move the numbers.',
  subheadline:
    "I'm a frontend engineer at Octro, building slot games in Cocos and enterprise React tooling in the same week. Three years in, I lead six developers and work AI-first — Claude writes the boilerplate, I own the architecture.",
  bioShort:
    'Frontend-leaning full-stack engineer in Noida. I lead six developers at Octro across slot games, internal apps and back office, design reusable React systems, and ship features tied to real revenue.',
  bioLong: [
    "I build web apps, and increasingly I lead the people building them. I'm a Senior Member of Technical Staff at Octro, where I mentor six engineers across slot development, app development and back office, run the code reviews, and plan features for our LTS game.",
    "My range is the unusual part. In the same sprint I'll write slot and app modules in the Cocos engine and JavaScript, then switch to a high-traffic React and Redux back office where the work is measured in support tickets avoided — I've cut manual intervention by 30% and support response times in half by making one internal tool genuinely responsive.",
    'I care about the parts users never see: reusable component libraries that keep internal apps consistent, Redux and Context state that survives complex data-driven workflows, Node and Express services wired to internal microservices, and deployments on AWS with Docker. Good frontend is mostly good architecture with a coat of paint.',
    'I work AI-first, as a practice rather than a talking point. On WanderPlot I used Claude across architecture, backend and frontend, but the real engineering was making an LLM cheap and fast: TTL caching, Redis single-flight coalescing, and a deterministic scoring engine that keeps the model out of decisions it is bad at. That took repeat itinerary loads from ten seconds to under fifty milliseconds.',
  ],
  connectLine:
    "Open to new roles and the occasional side-quest. If you're building something new, I'd like to hear about it.",
  email: 'psarvagyasingh@gmail.com',
  phone: '+91-9516718577',
  socials: [
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/sarvagya-singh-a4bb901a3/',
      handle: 'sarvagya-singh',
    },
  ],
  resumePdf: '/resume/Sarvagya-Singh-Frontend-Engineer-2026.pdf',
  ogImage: '/og/home.png',
};
