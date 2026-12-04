import type { SkillGroup } from './types'

// Copied verbatim from CLAUDE.md "Technical Skills".
export const skillGroups: SkillGroup[] = [
  { name: 'Languages', skills: ['Go', 'TypeScript', 'JavaScript', 'SQL', 'HTML', 'CSS'] },
  {
    name: 'Backend',
    skills: ['Go (Gin, Fiber)', 'Node.js', 'Express.js', 'NestJS', 'RESTful APIs', 'WebSocket'],
  },
  { name: 'Frontend', skills: ['Next.js', 'React', 'Tailwind CSS'] },
  { name: 'Databases', skills: ['PostgreSQL', 'Redis', 'MySQL', 'Supabase'] },
  {
    name: 'Tools & Infra',
    skills: ['Docker', 'Git/GitHub', 'Postman', 'Claude Code (agentic/spec-driven workflows)'],
  },
]
