export const DEFAULT_SITE_THEME = 'stone';

export const SITE_THEME_OPTIONS = [
  { label: 'Stone', value: 'stone' },
  { label: 'Neutral', value: 'neutral' },
  { label: 'Matcha', value: 'matcha' },
  { label: 'Chocolate', value: 'chocolate' },
] as const;

export type SiteThemeName = (typeof SITE_THEME_OPTIONS)[number]['value'];

const siteThemeNames = new Set<string>(
  SITE_THEME_OPTIONS.map(({ value }) => value),
);

const SITE_THEME_FONT_FAMILIES: Record<SiteThemeName, readonly string[]> = {
  stone: [
    'Figtree:wght@400;500;600;700',
    'JetBrains+Mono:wght@400;500;600;700',
    'Montserrat:wght@400;500;600;700',
    'TASA+Explorer:wght@800',
  ],
  neutral: ['Figtree:wght@400;500;600;700', 'TASA+Explorer:wght@800'],
  matcha: [
    'DM+Sans:wght@400;500;600;700',
    'JetBrains+Mono:wght@400;500;600;700',
    'Playwrite+US+Trad:wght@400',
    'TASA+Explorer:wght@800',
  ],
  chocolate: [
    'Albert+Sans:wght@400;500;600;700',
    'Fraunces:wght@400;500;600;700',
    'JetBrains+Mono:wght@400;500;600;700',
    'TASA+Explorer:wght@800',
  ],
};

export function isSiteThemeName(value: unknown): value is SiteThemeName {
  return typeof value === 'string' && siteThemeNames.has(value);
}

export function resolveSiteThemeName(value: unknown): SiteThemeName {
  return isSiteThemeName(value) ? value : DEFAULT_SITE_THEME;
}

export function getGoogleFontsHref(value: unknown): string {
  const families = SITE_THEME_FONT_FAMILIES[resolveSiteThemeName(value)];
  return `https://fonts.googleapis.com/css2?${families
    .map((family) => `family=${family}`)
    .join('&')}&display=swap`;
}
