import type { Env } from './types';

export const ADMIN_COOKIE_NAME = 'cmw_admin';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days
const LOCAL_DEV_FALLBACK_PASSCODE = '1234';

export interface AuthStatus {
  authenticated: boolean;
  method: 'access' | 'cookie' | 'none';
  email?: string;
  usingLocalDefaultPasscode: boolean;
  configured: boolean;
}

function isLocalhost(request: Request): boolean {
  try {
    const host = new URL(request.url).hostname;
    return host === 'localhost' || host === '127.0.0.1';
  } catch {
    return false;
  }
}

function getEffectivePasscode(request: Request, env: Env): { passcode: string | null; isLocalDefault: boolean } {
  const configured = env.ADMIN_PASSCODE?.trim();
  if (configured && configured.length > 0) {
    return { passcode: configured, isLocalDefault: false };
  }
  if (isLocalhost(request)) {
    return { passcode: LOCAL_DEV_FALLBACK_PASSCODE, isLocalDefault: true };
  }
  return { passcode: null, isLocalDefault: false };
}

function parseCookies(header: string | null): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(value);
  }
  return cookies;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(`cmw-session:${secret}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function createSessionToken(secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = String(exp);
  const sig = await hmacSha256Hex(secret, payload);
  return `${payload}.${sig}`;
}

async function verifySessionToken(secret: string, token: string): Promise<boolean> {
  const dot = token.indexOf('.');
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d+$/.test(payload) || !/^[0-9a-f]{64}$/.test(sig)) return false;

  const exp = Number(payload);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;

  const expected = await hmacSha256Hex(secret, payload);
  return timingSafeEqual(sig, expected);
}

export async function getAuthStatus(request: Request, env: Env): Promise<AuthStatus> {
  const { passcode, isLocalDefault } = getEffectivePasscode(request, env);
  const hasAllowedEmails = Boolean(env.ADMIN_ALLOWED_EMAILS?.trim());
  const configured = Boolean(passcode) || hasAllowedEmails;

  // 1. Cloudflare Access authenticated email header
  const accessEmail = request.headers.get('Cf-Access-Authenticated-User-Email')?.trim().toLowerCase();
  if (accessEmail) {
    const allowedRaw = env.ADMIN_ALLOWED_EMAILS?.trim();
    if (!allowedRaw) {
      return {
        authenticated: true,
        method: 'access',
        email: accessEmail,
        usingLocalDefaultPasscode: isLocalDefault,
        configured: true,
      };
    }
    const allowed = allowedRaw
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (allowed.includes(accessEmail)) {
      return {
        authenticated: true,
        method: 'access',
        email: accessEmail,
        usingLocalDefaultPasscode: isLocalDefault,
        configured: true,
      };
    }
  }

  // 2. Signed session cookie validated with ADMIN_PASSCODE
  if (passcode) {
    const cookies = parseCookies(request.headers.get('Cookie'));
    const token = cookies[ADMIN_COOKIE_NAME];
    if (token && (await verifySessionToken(passcode, token))) {
      return {
        authenticated: true,
        method: 'cookie',
        usingLocalDefaultPasscode: isLocalDefault,
        configured: true,
      };
    }
  }

  return {
    authenticated: false,
    method: 'none',
    usingLocalDefaultPasscode: isLocalDefault,
    configured,
  };
}

function buildCookieHeader(request: Request, value: string, maxAge: number): string {
  const isHttps = new URL(request.url).protocol === 'https:';
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function handleAdminLogin(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'POST' });
  }

  const { passcode, isLocalDefault } = getEffectivePasscode(request, env);
  if (!passcode) {
    return jsonResponse(
      {
        ok: false,
        error:
          'Admin login is not configured yet. Add ADMIN_PASSCODE as a Worker secret in Cloudflare (or configure Cloudflare Access for /admin).',
      },
      503,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const candidate =
    body && typeof body === 'object' && 'passcode' in body && typeof (body as { passcode?: unknown }).passcode === 'string'
      ? (body as { passcode: string }).passcode.trim()
      : '';

  if (!candidate || !timingSafeEqual(candidate, passcode)) {
    return jsonResponse({ ok: false, error: 'Incorrect passcode. Please try again.' }, 401);
  }

  const token = await createSessionToken(passcode);
  return jsonResponse(
    {
      ok: true,
      usingLocalDefaultPasscode: isLocalDefault,
    },
    200,
    {
      'Set-Cookie': buildCookieHeader(request, token, SESSION_MAX_AGE_SECONDS),
    },
  );
}

export function handleAdminLogout(request: Request): Response {
  return jsonResponse(
    { ok: true },
    200,
    {
      'Set-Cookie': buildCookieHeader(request, '', 0),
    },
  );
}
