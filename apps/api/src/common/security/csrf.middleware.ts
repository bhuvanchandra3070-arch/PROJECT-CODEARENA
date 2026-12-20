import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export const CSRF_COOKIE_NAME = 'ca_csrf';
export const CSRF_HEADER_NAME = 'x-csrf-token';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const CSRF_EXEMPT_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/verify-email',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/submissions/internal/notify',
]);

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function createCsrfMiddleware(allowedOrigins: string[], isSecure: boolean, cookieDomain?: string) {
  const originSet = new Set(allowedOrigins.map((o) => o.toLowerCase()));

  return (req: Request, res: Response, next: NextFunction): void => {
    // Issue CSRF token cookie if missing so the SPA can echo it on mutations
    let csrfCookie = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;
    if (!csrfCookie) {
      csrfCookie = randomBytes(24).toString('hex');
      res.cookie(CSRF_COOKIE_NAME, csrfCookie, {
        httpOnly: false, // Readable by frontend JS to send via x-csrf-token header
        sameSite: 'lax',
        secure: isSecure,
        path: '/',
        ...(cookieDomain ? { domain: cookieDomain } : {}),
      });
    }

    if (SAFE_METHODS.has(req.method)) {
      next();
      return;
    }

    // Internal judge webhook authenticates with x-judge-token, never cookies
    const pathOnly = req.originalUrl.split('?')[0] ?? req.path;
    if (pathOnly === '/api/submissions/internal/notify') {
      next();
      return;
    }

    // Defense 1: Check Origin header when present (blocks cross-origin form/fetch CSRF)
    const originHeader = req.headers.origin?.replace(/\/$/, '').toLowerCase();
    if (originHeader && !originSet.has(originHeader)) {
      res.status(403).json({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Cross-origin request blocked by CSRF policy.',
        path: req.originalUrl,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Defense 2: Double-submit CSRF token on cookie-authenticated mutations
    const hasAuthCookie = Boolean(req.cookies?.ca_access || req.cookies?.ca_refresh);
    const hasBearerHeader = Boolean(req.headers.authorization?.startsWith('Bearer '));
    if (hasAuthCookie && !hasBearerHeader && !CSRF_EXEMPT_PATHS.has(pathOnly)) {
      const headerToken = req.headers[CSRF_HEADER_NAME] as string | undefined;
      if (!headerToken || !csrfCookie || !safeEqual(headerToken, csrfCookie)) {
        res.status(403).json({
          statusCode: 403,
          error: 'Forbidden',
          message: 'Missing or invalid CSRF token.',
          path: req.originalUrl,
          timestamp: new Date().toISOString(),
        });
        return;
      }
    }

    next();
  };
}
