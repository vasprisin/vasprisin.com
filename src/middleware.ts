import { defineMiddleware } from 'astro:middleware';
import { SECURITY_HEADERS } from './security-headers.mjs';

// Adds the security headers to on-demand (server-rendered) responses, e.g. /api/submit
// and the 404 page. Prerendered pages are served as static files by the Node adapter,
// so they get the same headers from integrations/security-headers.mjs instead.
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    try {
      if (!response.headers.has(key)) response.headers.set(key, value);
    } catch {
      // Some responses (e.g. Response.redirect) have immutable headers; leave them as they are.
    }
  }
  return response;
});
