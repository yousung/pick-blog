import { defineConfig, passthroughImageService } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeRaw from 'rehype-raw';
import rehypeAffiliate from './src/lib/rehype-affiliate.mjs';

// Posts that declare an external canonical URL stay out of the sitemap.
import { readCanonicalSlugs, readPostLastmod } from './src/lib/canonical-slugs.mjs';
const postsDir = new URL('./src/content/posts/', import.meta.url);
const externalCanonical = await readCanonicalSlugs(postsDir);
const postLastmod = await readPostLastmod(postsDir);

export default defineConfig({
  site: 'https://pick.lovizu.com',
  output: 'static',
  image: { service: passthroughImageService() },
  build: { inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        return !externalCanonical.some((slug) => path === `/posts/${slug}/`);
      },
      serialize: (item) => {
        const slug = new URL(item.url).pathname.match(/^\/posts\/([^/]+)\/$/)?.[1];
        const lastmod = slug && postLastmod.get(slug);
        return lastmod ? { ...item, lastmod: lastmod.toISOString() } : item;
      }
    })
  ],
  markdown: {
    rehypePlugins: [rehypeRaw, rehypeAffiliate]
  }
});
