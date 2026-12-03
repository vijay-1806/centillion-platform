export const DESIGN_TOKENS = {
  colors: {
    background: '#FFFFFF',
    surface: '#F5F5F5',
    surfaceMuted: '#EBEBEB',
    ink: '#000000',
    inkInverted: '#FFFFFF',
    border: '#E5E5E5',
    borderMid: '#D4D4D4',
    borderStrong: '#000000',
    grays: {
      100: '#F5F5F5',
      200: '#E5E5E5',
      300: '#D4D4D4',
      400: '#A3A3A3',
      500: '#737373',
      700: '#404040',
      900: '#171717',
    },
  },
  fonts: {
    display: "'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    serif: "'Instrument Serif', Georgia, serif",
    sans: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
  },
  typeScale: {
    hero: 'clamp(3rem, 7.6vw, 7.25rem)',
    h2: 'clamp(2.25rem, 5.2vw, 4.75rem)',
    h3: 'clamp(1.375rem, 2.2vw, 2rem)',
    lead: 'clamp(1.125rem, 1.8vw, 1.5rem)',
    body: '1rem',
    micro: '0.75rem',
  },
  grid: {
    columns: 12,
    containerMaxPx: 1440,
    breakpoints: {
      mobile: 360,
      tablet: 768,
      desktop: 1024,
      wide: 1440,
      ultrawide: 2560,
    },
  },
} as const;

export interface SectionWaypoint {
  index: string;
  total: string;
  id: string;
  label: string;
  short: string;
}

export const SECTION_WAYPOINTS: readonly SectionWaypoint[] = [
  { index: '01', total: '07', id: 'ontology', label: '01 / 07 — Overview', short: 'Overview' },
  { index: '02', total: '07', id: 'systems', label: '02 / 07 — Offerings', short: 'Offerings' },
  { index: '03', total: '07', id: 'workbench', label: '03 / 07 — Workbench', short: 'Workbench' },
  { index: '04', total: '07', id: 'stress-test', label: '04 / 07 — Stress Test', short: 'Stress Test' },
  { index: '05', total: '07', id: 'verticals', label: '05 / 07 — Blueprints', short: 'Blueprints' },
  { index: '06', total: '07', id: 'index', label: '06 / 07 — Capability Book', short: 'Capabilities' },
  { index: '07', total: '07', id: 'contact', label: '07 / 07 — Engagement', short: 'Scope' },
] as const;
