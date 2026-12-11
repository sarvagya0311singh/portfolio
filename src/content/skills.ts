import type { SkillGroup } from '@/types/content';

export const skills: SkillGroup[] = [
  {
    name: 'Languages',
    items: [
      { name: 'JavaScript (ES6+)', level: 'core' },
      { name: 'TypeScript', level: 'core' },
      { name: 'HTML5', level: 'core' },
      { name: 'CSS3', level: 'core' },
      { name: 'Python', level: 'working' },
      { name: 'C++', level: 'familiar' },
    ],
  },
  {
    name: 'Frontend & State',
    items: [
      { name: 'React.js', level: 'core' },
      { name: 'Next.js', level: 'core' },
      { name: 'Redux', level: 'core' },
      { name: 'Redux Toolkit', level: 'core' },
      { name: 'Context API', level: 'working' },
      { name: 'Responsive design', level: 'core' },
      { name: 'Bootstrap', level: 'working' },
    ],
  },
  {
    name: 'Backend & APIs',
    items: [
      { name: 'Node.js', level: 'working' },
      { name: 'Express.js', level: 'working' },
      { name: 'REST APIs', level: 'working' },
      { name: 'FastAPI', level: 'familiar' },
    ],
  },
  {
    name: 'Databases',
    items: [
      { name: 'MongoDB', level: 'working' },
      { name: 'Redis', level: 'working' },
      { name: 'PostgreSQL', level: 'familiar' },
    ],
  },
  {
    name: 'Cloud & DevOps',
    items: [
      { name: 'AWS EC2', level: 'working' },
      { name: 'AWS S3', level: 'working' },
      { name: 'Docker', level: 'working' },
      { name: 'Jenkins', level: 'familiar' },
    ],
  },
  {
    name: 'Tools',
    items: [
      { name: 'Git', level: 'core' },
      { name: 'Jira', level: 'working' },
      { name: 'Confluence', level: 'working' },
      { name: 'Figma', level: 'working' },
    ],
  },
  {
    name: 'Concepts',
    items: [
      { name: 'Component architecture', level: 'core' },
      { name: 'UI performance', level: 'core' },
      { name: 'Design systems', level: 'core' },
      { name: 'API design', level: 'working' },
      { name: 'Agile / Scrum', level: 'working' },
    ],
  },
  {
    name: 'Also',
    items: [{ name: 'Cocos game engine', level: 'working' }],
  },
];
