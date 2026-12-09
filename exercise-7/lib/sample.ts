import { scoreReview } from './review';

export const sampleCv = 'Full-stack developer. Built a React and TypeScript dashboard with reusable components. Implemented REST endpoints using Node.js and Express. Created PostgreSQL schemas for two portfolio projects. Deployed a demo to Vercel.';
export const sampleJob = 'Remote junior full-stack developer. Required: React and TypeScript experience, Node.js REST APIs, PostgreSQL, and automated tests. Preferred: experience deploying applications to Vercel.';
export const sampleReview = scoreReview({
  summary: 'Your portfolio shows evidence for the core stack. Automated testing is the clearest gap to address before applying.',
  requirements: [
    { requirement: 'React and TypeScript', priority: 'required', status: 'evidenced', evidence: 'Built a React and TypeScript dashboard with reusable components.' },
    { requirement: 'Node.js REST APIs', priority: 'required', status: 'evidenced', evidence: 'Implemented REST endpoints using Node.js and Express.' },
    { requirement: 'PostgreSQL', priority: 'required', status: 'evidenced', evidence: 'Created PostgreSQL schemas for two portfolio projects.' },
    { requirement: 'Automated tests', priority: 'required', status: 'not shown', evidence: 'The CV does not mention automated tests.' },
    { requirement: 'Vercel deployment', priority: 'preferred', status: 'evidenced', evidence: 'Deployed a demo to Vercel.' },
  ],
  improvements: [
    'If you already write tests, name the framework and one behavior you covered. Otherwise, add an API integration test to your portfolio project.',
    'Link the deployed dashboard and include a repository link so the reviewer can inspect the React and TypeScript work.',
    'Expand your PostgreSQL bullet with one schema decision you made and why it mattered.',
  ],
});
