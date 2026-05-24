import { createHmac, timingSafeEqual } from 'node:crypto';
import { redirect } from 'react-router';
import { getEnv } from './env.server';

const cookieName = 'novelya_session';
const maxAge = 60 * 60 * 24 * 30;

function base64UrlEncode(value: string | Buffer) {
  return Buffer.from(value).toString('base64url');
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, 'base64url').toString('utf8');
}

function sessionSecret() {
  const secret = getEnv('SESSION_SECRET') ?? getEnv('DATABASE_URL') ?? 'novelya-local-session-secret';
  if (process.env.NODE_ENV === 'production' && !getEnv('SESSION_SECRET')) {
    throw new Error('SESSION_SECRET is required in production.');
  }
  return secret;
}

function sign(payload: string) {
  return createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
}

function verifySignature(payload: string, signature: string) {
  const expected = sign(payload);
  const left = Buffer.from(expected);
  const right = Buffer.from(signature);
  return left.length === right.length && timingSafeEqual(left, right);
}

function parseCookies(cookieHeader: string | null) {
  const cookies = new Map<string, string>();
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;

    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    cookies.set(key, decodeURIComponent(value));
  }

  return cookies;
}

function serializeCookie(value: string, options: { expires?: Date; maxAge?: number } = {}) {
  const pieces = [
    `${cookieName}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
  ];

  if (process.env.NODE_ENV === 'production') pieces.push('Secure');
  if (options.maxAge !== undefined) pieces.push(`Max-Age=${options.maxAge}`);
  if (options.expires) pieces.push(`Expires=${options.expires.toUTCString()}`);

  return pieces.join('; ');
}

export function getSessionUserId(request: Request) {
  const cookie = parseCookies(request.headers.get('cookie')).get(cookieName);
  if (!cookie) return null;

  const [payload, signature] = cookie.split('.');
  if (!payload || !signature || !verifySignature(payload, signature)) return null;

  try {
    const data = JSON.parse(base64UrlDecode(payload)) as { userId?: string; exp?: number };
    if (!data.userId || !data.exp || data.exp < Date.now()) return null;
    return data.userId;
  } catch {
    return null;
  }
}

export function createSessionCookie(userId: string) {
  const payload = base64UrlEncode(
    JSON.stringify({
      userId,
      exp: Date.now() + maxAge * 1000,
    }),
  );

  return serializeCookie(`${payload}.${sign(payload)}`, { maxAge });
}

export function createUserSession(userId: string, redirectTo = '/home') {
  return redirect(redirectTo, {
    headers: {
      'Set-Cookie': createSessionCookie(userId),
    },
  });
}

export function destroyUserSession(redirectTo = '/login') {
  return redirect(redirectTo, {
    headers: {
      'Set-Cookie': serializeCookie('', { expires: new Date(0), maxAge: 0 }),
    },
  });
}

export function redirectIfAuthenticated(request: Request, redirectTo = '/home') {
  if (getSessionUserId(request)) throw redirect(redirectTo);
}

export function loginRedirect(request: Request) {
  const url = new URL(request.url);
  const redirectTo = `${url.pathname}${url.search}`;
  throw redirect(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
}
