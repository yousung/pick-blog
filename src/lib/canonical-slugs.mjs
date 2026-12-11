import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

async function readFronts(dirUrl) {
  const root = fileURLToPath(dirUrl);
  const entries = await readdir(root, { recursive: true });
  const fronts = [];
  for (const entry of entries) {
    if (!entry.endsWith('.md')) continue;
    const text = await readFile(path.join(root, entry), 'utf8');
    fronts.push(text.split(/^---$/m)[1] ?? '');
  }
  return fronts;
}

const field = (front, key) => front.match(new RegExp(`^${key}:\\s*["']?([^"'\\n]+)["']?`, 'm'))?.[1]?.trim();

/** Slugs of posts that declare an external canonical URL in frontmatter. */
export async function readCanonicalSlugs(dirUrl) {
  return (await readFronts(dirUrl))
    .filter((front) => /^canonical:/m.test(front))
    .map((front) => field(front, 'slug'))
    .filter(Boolean);
}

/** Map of post slug -> last modified Date (updatedDate, else date) for sitemap lastmod. */
export async function readPostLastmod(dirUrl) {
  const map = new Map();
  for (const front of await readFronts(dirUrl)) {
    const slug = field(front, 'slug');
    const when = new Date(field(front, 'updatedDate') ?? field(front, 'date'));
    if (slug && !Number.isNaN(when.getTime())) map.set(slug, when);
  }
  return map;
}
