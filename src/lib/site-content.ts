import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';
import { isPdfPath } from './cv';
import { DEFAULT_SITE_THEME } from './site-theme-options';

const reader = createReader(process.cwd(), keystaticConfig);
const shouldCache =
  import.meta.env.PROD &&
  (typeof process === 'undefined' || process.env.VITEST !== 'true');

export const defaultSiteSettings = {
  name: 'Academic Portfolio',
  defaultContributorName: '',
  title: '',
  theme: DEFAULT_SITE_THEME,
  description:
    'An academic portfolio for research, writing, and professional work.',
  email: '',
  location: '',
  googleAnalyticsMeasurementId: '',
  socialImage: null,
  socialLinks: [],
  showAboutPage: true,
  showCvPage: false,
  showPublicationsPage: true,
  showTalksPage: true,
  showBlogPage: true,
  showProjectsPage: true,
  showServicesPage: true,
};

export const defaultHome = {
  eyebrow: 'Research · Writing · Practice',
  heading: 'A place for academic work and ideas.',
  introduction:
    'This site is ready for your biography, publications, projects, services, and writing.',
  portrait: null,
  primaryCtaLabel: 'About',
  primaryCtaUrl: '/about/',
  secondaryCtaLabel: 'Publications',
  secondaryCtaUrl: '/publications/',
  showFeaturedPublications: true,
  showFeaturedProjects: true,
  showLatestPosts: true,
  showNews: true,
};

export const defaultAbout = {
  heading: 'About',
  portrait: null,
  introduction: '',
  biography: '',
  affiliations: [],
  education: [],
  researchInterests: [],
  contactNote: '',
};

export const defaultCv = {
  heading: 'Curriculum vitae',
  introduction: '',
  pdf: null,
  presentation: [],
  externalUrl: '',
};

async function readSiteSettings() {
  return {
    ...defaultSiteSettings,
    ...((await reader.singletons.siteSettings.read()) ?? {}),
  };
}

async function readHomeContent() {
  return (await reader.singletons.home.read()) ?? defaultHome;
}

async function readAboutContent() {
  return (await reader.singletons.about.read()) ?? defaultAbout;
}

async function readCvContent() {
  const content = await reader.singletons.cv.read();

  return {
    ...defaultCv,
    ...(content ?? {}),
    pdf: isPdfPath(content?.pdf) ? content.pdf : null,
  };
}

let cachedSiteSettings: ReturnType<typeof readSiteSettings> | null = null;
let cachedHomeContent: ReturnType<typeof readHomeContent> | null = null;
let cachedAboutContent: ReturnType<typeof readAboutContent> | null = null;
let cachedCvContent: ReturnType<typeof readCvContent> | null = null;

export function getSiteSettings() {
  if (!shouldCache) return readSiteSettings();
  return (cachedSiteSettings ??= readSiteSettings());
}

export function getHomeContent() {
  if (!shouldCache) return readHomeContent();
  return (cachedHomeContent ??= readHomeContent());
}

export function getAboutContent() {
  if (!shouldCache) return readAboutContent();
  return (cachedAboutContent ??= readAboutContent());
}

export function getCvContent() {
  if (!shouldCache) return readCvContent();
  return (cachedCvContent ??= readCvContent());
}
