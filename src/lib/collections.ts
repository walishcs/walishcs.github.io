import { getCollection, type CollectionEntry } from 'astro:content';
import { buildBlogSeriesNavigation } from './blog-series';
import {
  filterPublished,
  groupByYear,
  selectFeatured,
  sortByDateDesc,
} from './collection-utils';
import {
  comparePublicationYears,
  type PublicationYear,
} from './publication-utils';

type PublicationEntry = CollectionEntry<'publications'>;

const shouldCache =
  import.meta.env.PROD &&
  (typeof process === 'undefined' || process.env.VITEST !== 'true');

let cachedPublishedPosts: Promise<CollectionEntry<'blog'>[]> | null = null;
let cachedProjects: Promise<CollectionEntry<'projects'>[]> | null = null;
let cachedTalks: Promise<CollectionEntry<'talks'>[]> | null = null;
let cachedActiveServices: Promise<CollectionEntry<'services'>[]> | null = null;
let cachedNews: Promise<CollectionEntry<'news'>[]> | null = null;
let cachedPublications: Promise<PublicationEntry[]> | null = null;

async function loadPublishedPosts() {
  const posts = await getCollection('blog');
  return sortByDateDesc(
    filterPublished(posts, {
      isDraft: (entry) => entry.data.draft,
      publishedAt: (entry) => entry.data.publishedAt,
    }),
    (entry) => entry.data.publishedAt,
  );
}

export function getPublishedPosts() {
  if (!shouldCache) return loadPublishedPosts();
  return (cachedPublishedPosts ??= loadPublishedPosts());
}

async function loadProjects() {
  const projects = await getCollection('projects');
  return sortByDateDesc(projects, (entry) => entry.data.startDate);
}

export function getProjects() {
  if (!shouldCache) return loadProjects();
  return (cachedProjects ??= loadProjects());
}

export async function getBlogSeriesNavigation(
  publishedPosts: CollectionEntry<'blog'>[],
) {
  return buildBlogSeriesNavigation(
    await getCollection('blogSeries'),
    publishedPosts,
  );
}

async function loadTalks() {
  const talks = await getCollection('talks');
  return sortByDateDesc(talks, (entry) => entry.data.date);
}

export function getTalks() {
  if (!shouldCache) return loadTalks();
  return (cachedTalks ??= loadTalks());
}

async function loadActiveServices() {
  const services = await getCollection('services');
  return services
    .filter((entry) => entry.data.active)
    .sort(
      (a, b) =>
        a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
    );
}

export function getActiveServices() {
  if (!shouldCache) return loadActiveServices();
  return (cachedActiveServices ??= loadActiveServices());
}

async function loadNews() {
  return sortByDateDesc(
    await getCollection('news'),
    (entry) => entry.data.date,
  );
}

export function getNews() {
  if (!shouldCache) return loadNews();
  return (cachedNews ??= loadNews());
}

async function loadPublications() {
  const publications = await getCollection('publications');
  return [...publications].sort(
    (a, b) =>
      comparePublicationYears(
        a.data.year as PublicationYear,
        b.data.year as PublicationYear,
      ) || a.data.title.localeCompare(b.data.title),
  );
}

export function getPublications() {
  if (!shouldCache) return loadPublications();
  return (cachedPublications ??= loadPublications());
}

export async function getFeaturedPublications(limit = 3) {
  return selectFeatured(
    await getPublications(),
    (entry) => entry.data.featured,
    limit,
  );
}

export async function getFeaturedProjects(limit = 3) {
  return selectFeatured(
    await getProjects(),
    (entry) => entry.data.featured,
    limit,
  );
}

export async function getPublicationsByYear() {
  const groups = new Map<PublicationYear, PublicationEntry[]>();

  for (const publication of await getPublications()) {
    const year = publication.data.year as PublicationYear;
    const entries = groups.get(year) ?? [];
    entries.push(publication);
    groups.set(year, entries);
  }

  return [...groups.entries()]
    .sort(([first], [second]) => comparePublicationYears(first, second))
    .map(([year, entries]) => ({ year, entries }));
}

export async function getTalksByYear() {
  return groupByYear(await getTalks(), (entry) =>
    Number(entry.data.date.slice(0, 4)),
  );
}
