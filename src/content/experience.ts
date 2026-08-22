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
      'Team lead for the LTS game. I mentor six engineers across slots, app and back office, own the app module of the LTS feature, and drive development with an AI-first workflow.',
    highlights: [
      {
        text: 'Lead and mentor six developers across slot development, app development and back office; run the code reviews and feature planning for the LTS game.',
        metric: { value: '6', label: 'engineers mentored', note: 'slots · app · back office' },
        tags: ['Leadership'],
      },
      {
        text: 'Shipped the Intelligent Lobby feature, which lifted overall revenue by 11%, user engagement by 16% and in-game purchases by 7%.',
        metric: { value: '+11%', label: 'overall revenue', note: 'Intelligent Lobby' },
        tags: ['Impact'],
      },
      {
        text: 'Optimized a high-traffic back office in React, Redux and Bootstrap — improved responsiveness, reduced manual intervention by 30% and cut support response times in half.',
        metric: { value: '50%', label: 'faster support response', note: 'back office' },
        tags: ['React', 'Redux', 'Performance'],
      },
      {
        text: 'Built and maintained slot and app modules for LTS with the Cocos engine and JavaScript, shipping on schedule against a live release train.',
        tags: ['Cocos', 'Games'],
      },
      {
        text: 'Designed reusable React component libraries to speed up new-module development and hold design consistency across internal web apps.',
        tags: ['Design systems'],
      },
      {
        text: 'Architected frontend state with Redux, Redux Toolkit and Context API for complex data-driven workflows across multiple internal tools.',
        tags: ['State'],
      },
      {
        text: 'Designed and built REST APIs and backend services in Node.js and Express connecting frontend apps to internal microservices.',
        tags: ['Node.js', 'APIs'],
      },
      {
        text: 'Built scalable Node.js backend modules processing high-volume operational data, with MongoDB for persistence and Redis for caching and session management.',
        tags: ['Node.js', 'MongoDB', 'Redis'],
      },
      {
        text: 'Implemented API data-handling and validation layers in Node.js for reliable data flow to dashboards, and refactored legacy modules for maintainability and load time.',
        tags: ['Node.js'],
      },
      {
        text: 'Deployed and monitored services on AWS EC2 with assets on S3 in Dockerized environments.',
        tags: ['AWS', 'Docker'],
      },
    ],
    stack: [
      'React',
      'Redux Toolkit',
      'TypeScript',
      'JavaScript',
      'Node.js',
      'Express',
      'MongoDB',
      'Redis',
      'Cocos',
      'AWS EC2',
      'AWS S3',
      'Docker',
      'Bootstrap',
    ],
  },
];
