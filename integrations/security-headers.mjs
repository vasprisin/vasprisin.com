import { readFile, writeFile } from 'node:fs/promises';
import { SECURITY_HEADERS } from '../src/security-headers.mjs';

// The Node adapter serves prerendered pages straight from dist/client, so Astro
// middleware never runs for them. With `staticHeaders: true` the adapter reads
// dist/_headers.json at start-up and sets the headers listed there on each
// prerendered page. This integration writes our security headers into that file
// for every prerendered route (keeping any header the adapter already wrote).
export default function securityHeaders() {
  let outDir;
  let pathnames = [];
  return {
    name: 'vasprisin:security-headers',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = config.outDir;
      },
      'astro:build:generated': ({ routeToHeaders }) => {
        pathnames = [...(routeToHeaders?.keys() ?? [])];
      },
      'astro:build:done': async () => {
        if (!outDir || pathnames.length === 0) return;
        const file = new URL('_headers.json', outDir);
        let existing = [];
        try {
          existing = JSON.parse(await readFile(file, 'utf-8'));
        } catch {
          existing = [];
        }
        const byPath = new Map(existing.map((e) => [e.pathname, e.headers]));
        const out = pathnames.map((pathname) => {
          const headers = [...(byPath.get(pathname) ?? [])];
          for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
            if (!headers.some((h) => h.key.toLowerCase() === key.toLowerCase())) headers.push({ key, value });
          }
          return { pathname, headers };
        });
        await writeFile(file, JSON.stringify(out));
      },
    },
  };
}
