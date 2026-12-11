// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';
import { readdirSync, readFileSync } from 'node:fs';
import securityHeaders from './integrations/security-headers.mjs';

// Blog post dates (frontmatter `date:`) by slug, so the sitemap can carry a real <lastmod>.
const BLOG_DIR = new URL('./src/content/blog/', import.meta.url);
const postDates = Object.fromEntries(
  readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => [f.replace(/\.md$/, ''), readFileSync(new URL(f, BLOG_DIR), 'utf-8').match(/^date:\s*(\S+)/m)?.[1]])
    .filter(([, date]) => date && !Number.isNaN(Date.parse(date))),
);

// https://astro.build/config
export default defineConfig({
  site: 'https://vasprisin.com',
  // Canonical tags, internal links and llms.txt all use no-trailing-slash URLs.
  // 'never' makes the sitemap match them and 301s /path/ -> /path (node adapter).
  trailingSlash: 'never',
  output: 'server',
  // staticHeaders: the adapter sets the headers in dist/_headers.json on prerendered pages.
  adapter: node({ mode: 'standalone', staticHeaders: true }),
  integrations: [
    sitemap({
      serialize(item) {
        const slug = item.url.match(/\/blog\/([^/]+)\/?$/)?.[1];
        if (slug && postDates[slug]) item.lastmod = new Date(postDates[slug]).toISOString();
        return item;
      },
    }),
    securityHeaders(),
  ],
  server: {
    host: '0.0.0.0',
    port: 5000,
    allowedHosts: true,
    hmr: {
      protocol: 'wss',
      clientPort: 443,
    },
  },
});
