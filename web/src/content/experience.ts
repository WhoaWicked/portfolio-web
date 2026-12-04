import type { Education, Experience } from './types'

// Copied verbatim from CLAUDE.md "Experience" and "Education"; each line is
// only split into fields, the words are unchanged.
export const experience: Experience[] = [
  {
    role: 'Full-Stack Developer Intern',
    organization: 'MS Track',
    mode: 'remote',
    period: 'Apr - Jun 2025',
    highlights: [
      'Built IoT monitoring dashboards (agriculture, weather, water) on an existing Node-RED to InfluxDB pipeline, with Flux queries for custom time ranges and aggregation windows, Recharts charts and a Leaflet device map',
      'Implemented JWT authentication with per-user device ownership checks, and validated InfluxDB measurements before registering a device',
      'Built a vehicle-sensor monitoring app with driver management, threshold alerts (speed, RPM, coolant temperature) and CSV export',
    ],
  },
]

export const education: Education = {
  institution: 'Kasetsart University',
  period: '2022 - 2025',
  degree: 'Bachelor of Information Technology',
  faculty: 'Faculty of Liberal Arts and Science',
  note: 'GPA: 3.61 (First Class Honors) | Completed in 3.5 years',
}
