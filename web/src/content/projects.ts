import type { Project } from './types'

// Copied verbatim from CLAUDE.md "Projects", in the same order.
export const projects: Project[] = [
  {
    name: 'Real-Time Log Monitoring & Alerting Service',
    repos: [
      { label: 'Backend', href: 'https://github.com/WhoaWicked/log-monitors-be' },
      { label: 'Frontend', href: 'https://github.com/WhoaWicked/log-monitors-fe' },
    ],
    tech: ['Go', 'Gin', 'PostgreSQL', 'Redis', 'WebSocket', 'React', 'Tailwind CSS', 'Docker'],
    highlights: [
      'Built a concurrent log-ingestion pipeline in Go using a worker pool and buffered channels, decoupling API writes from database inserts, with retries on failed inserts',
      "Implemented per-rule alert windows using Redis INCR counters with expiry, broadcasting WebSocket alerts when a service's error count crosses a configurable threshold",
      'Added JWT authentication (bcrypt, golang-jwt) to the ingestion and alert-rule endpoints',
      'Tested the WebSocket hub with go test -race (concurrent broadcast and register/unregister); benchmarked POST /logs locally at 2,860 req/s (p50=16.3ms, p95=23.5ms, p99=53.2ms) with 50 concurrent clients',
      "Deployed to a DigitalOcean VPS with Docker Compose, systemd and Nginx reverse proxy (Let's Encrypt HTTPS)",
    ],
  },
  {
    name: 'Fashion E-commerce Platform',
    repos: [
      { label: 'Backend', href: 'https://github.com/WhoaWicked/be-clothing-store' },
      { label: 'Frontend', href: 'https://github.com/WhoaWicked/fe-clothing-store' },
    ],
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'Supabase', 'Stripe'],
    highlights: [
      'Designed 3-tier RBAC (Admin, Staff, User) with role-scoped panels and an audit trail of critical actions (stock updates, order status changes, logins)',
      'Implemented Stripe checkout where the Next.js frontend triggers Express.js Payment Intent creation and confirms orders via Stripe Webhook events',
      'Built cart, catalog filtering, coupon codes, and post-purchase reviews',
    ],
  },
  {
    name: 'Pet Adoption Platform',
    repos: [{ label: 'Repo', href: 'https://github.com/WhoaWicked/pet-adoption' }],
    tech: ['NestJS', 'TypeScript', 'PostgreSQL', 'React', 'Jest', 'Gemini API'],
    highlights: [
      'Built a layered NestJS REST API (controller, service, repository) with raw SQL via pg, JWT authentication, and a global exception filter with a consistent error format',
      'Implemented adoption approval as a single transaction with row-level locking (SELECT … FOR UPDATE): approving one application rejects the others, marks the pet adopted and creates notifications atomically; an integration test on PostgreSQL confirms only one of two concurrent approvals succeeds',
      'Added on-demand AI summaries of adoption applications for pet owners (Gemini API) with request timeout and validated output, stored per application',
      'Wrote unit and integration tests with Jest; deployed to Vercel with Neon PostgreSQL',
    ],
  },
]
