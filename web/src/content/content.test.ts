// Guards the content rules from CLAUDE.md and doubles as a smoke test for the
// Vitest + jest-dom setup. It tests data only, not components.
import { describe, expect, it } from 'vitest'
import { education, experience, profile, projects, skillGroups } from '.'

describe('content', () => {
  it('lists the 3 projects in CLAUDE.md order', () => {
    expect(projects.map((p) => p.name)).toEqual([
      'Real-Time Log Monitoring & Alerting Service',
      'Fashion E-commerce Platform',
      'Pet Adoption Platform',
    ])
  })

  it('has Backend/Frontend repos for the first two projects and one for Pet Adoption', () => {
    expect(projects.map((p) => p.repos.map((r) => r.label))).toEqual([
      ['Backend', 'Frontend'],
      ['Backend', 'Frontend'],
      ['Repo'],
    ])
    for (const p of projects) {
      for (const r of p.repos) {
        expect(r.href).toMatch(/^https:\/\/github\.com\/WhoaWicked\//)
      }
    }
  })

  it('has no demo links or screenshots yet', () => {
    for (const p of projects) {
      expect(p.demoUrl).toBeUndefined()
      expect(p.screenshot).toBeUndefined()
    }
  })

  it('states that the benchmark was measured locally', () => {
    const bench = projects
      .flatMap((p) => p.highlights)
      .find((h) => h.includes('2,860 req/s'))
    expect(bench).toBeDefined()
    expect(bench).toContain('locally')
  })

  it('has exactly Email, GitHub and LinkedIn as contact links', () => {
    expect(profile.links).toEqual([
      { label: 'Email', href: 'mailto:somkiad.chueyked@gmail.com' },
      { label: 'GitHub', href: 'https://github.com/WhoaWicked' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/somkiad-chueyked-6b1709393' },
    ])
  })

  it('contains no phone number anywhere', () => {
    const all = JSON.stringify({ profile, projects, experience, education, skillGroups })
    expect(all).not.toMatch(/tel:/i)
    expect(all).not.toMatch(/\+?66[\s-]?\d|0\d{2}[\s-]?\d{3}[\s-]?\d{4}/)
  })

  it('has the 5 skill groups', () => {
    expect(skillGroups.map((g) => g.name)).toEqual([
      'Languages',
      'Backend',
      'Frontend',
      'Databases',
      'Tools & Infra',
    ])
  })
})

describe('test setup', () => {
  it('provides jsdom and jest-dom matchers', () => {
    const link = document.createElement('a')
    link.href = profile.links[0].href
    document.body.append(link)
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', 'mailto:somkiad.chueyked@gmail.com')
    link.remove()
  })
})
