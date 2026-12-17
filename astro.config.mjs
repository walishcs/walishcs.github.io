import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import markdoc from '@astrojs/markdoc';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import { defineConfig } from 'astro/config';

const skipKeystatic = process.env.SKIP_KEYSTATIC === 'true';

const SITE_THEMES = ['stone', 'neutral', 'matcha', 'chocolate'];
const DEFAULT_SITE_THEME = 'stone';
const SITE_THEME_CSS_ID = 'virtual:site-theme.css';
const RESOLVED_SITE_THEME_CSS_ID = '\0virtual:site-theme.css';

function readConfiguredSiteTheme() {
  try {
    const content = readFileSync(
      resolve(process.cwd(), 'src/content/singletons/site-settings.yaml'),
      'utf8',
    );
    const match = content.match(/^theme:\s*['"]?([a-z-]+)['"]?\s*$/m);
    const candidate = match?.[1];
    if (candidate && SITE_THEMES.includes(candidate)) {
      return candidate;
    }
  } catch {
    // Missing site-settings singleton falls back to the default Stone theme.
  }

  return DEFAULT_SITE_THEME;
}

function activeSiteThemeCssPlugin() {
  let isBuild = false;

  return {
    name: 'active-site-theme-css',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    resolveId(id) {
      if (id === SITE_THEME_CSS_ID) return RESOLVED_SITE_THEME_CSS_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_SITE_THEME_CSS_ID) return null;
      const themes = isBuild ? [readConfiguredSiteTheme()] : SITE_THEMES;
      return themes
        .map((theme) => `@import '@astryxdesign/theme-${theme}/theme.css';`)
        .join('\n');
    },
  };
}

export default defineConfig({
  site: 'https://walishcs.github.io',
  output: 'static',
  prefetch: {
    defaultStrategy: 'hover',
  },
  devToolbar: { enabled: false },
  integrations: [
    react(),
    markdoc(),
    sitemap(),
    ...(skipKeystatic ? [] : [keystatic()]),
  ],
  vite: {
    plugins: [activeSiteThemeCssPlugin()],
  },
});
