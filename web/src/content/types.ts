// Shapes of the portfolio content. Components receive these through props,
// so the same components can later render data that comes from /api/repos.

/** A labelled link: contact links and project repos. */
export interface Link {
  label: string
  href: string
}

/** A project screenshot (.webp in src/assets/). */
export interface Screenshot {
  src: string
  alt: string
}

export interface Profile {
  name: string
  role: string
  /** The Summary paragraph from CLAUDE.md, verbatim. */
  summary: string
  /** Email (mailto:), GitHub and LinkedIn. */
  links: Link[]
}

export interface Project {
  name: string
  /** One repo, or several labelled Backend / Frontend. */
  repos: Link[]
  tech: string[]
  /** Bullets from CLAUDE.md, verbatim. */
  highlights: string[]
  demoUrl?: string
  screenshot?: Screenshot
}

export interface Experience {
  role: string
  organization: string
  mode: string
  period: string
  highlights: string[]
}

export interface Education {
  institution: string
  period: string
  degree: string
  faculty: string
  note: string
}

export interface SkillGroup {
  name: string
  skills: string[]
}
