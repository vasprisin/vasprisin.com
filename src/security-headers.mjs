// Security headers sent with every page and API response.
// Kept deliberately small: none of these can block a script, style, font or embed.
// The only CSP directive is frame-ancestors (who may frame this site); there is no
// script-src/default-src, so nothing the page loads is affected.
export const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy': "frame-ancestors 'self'",
};
