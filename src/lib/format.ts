const longDateFormatter = new Intl.DateTimeFormat('en', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const monthYearFormatter = new Intl.DateTimeFormat('en', {
  year: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const taipeiDateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Taipei',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export interface BuildDateMetadata {
  copyrightYears: string;
  lastUpdated: string;
  lastUpdatedIso: string;
}

let cachedBuildDate: BuildDateMetadata | null = null;

export function getBuildDateMetadata(
  copyrightStartYear = 2026,
): BuildDateMetadata {
  if (cachedBuildDate && copyrightStartYear === 2026) return cachedBuildDate;

  const parts = taipeiDateFormatter
    .formatToParts(new Date())
    .reduce<Record<string, string>>((acc, part) => {
      if (part.type !== 'literal') acc[part.type] = part.value;
      return acc;
    }, {});

  const buildYear = Number(parts.year);
  const metadata: BuildDateMetadata = {
    copyrightYears:
      buildYear > copyrightStartYear
        ? `${copyrightStartYear}–${buildYear}`
        : `${copyrightStartYear}`,
    lastUpdated: `${parts.year}/${parts.month}/${parts.day}`,
    lastUpdatedIso: `${parts.year}-${parts.month}-${parts.day}`,
  };

  if (copyrightStartYear === 2026) cachedBuildDate = metadata;
  return metadata;
}

export function formatDate(value: string): string {
  return longDateFormatter.format(new Date(value));
}

export function formatDateRange(
  start?: string | null,
  end?: string | null,
): string {
  if (!start && !end) return '';
  const format = (value: string) => monthYearFormatter.format(new Date(value));

  if (start && end) return `${format(start)} – ${format(end)}`;
  if (start) return `${format(start)} – Present`;
  return `Through ${format(end!)}`;
}

export function labelFromSlug(value: string): string {
  return value
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
