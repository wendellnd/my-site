import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'bar_admin';
const MAX_AGE = 60 * 60 * 24 * 30;

// Keyed on the password too, so changing BAR_ADMIN_PASSWORD logs everyone out.
const key = () =>
  `${process.env.BAR_ADMIN_PASSWORD ?? ''}|${process.env.BAR_SCRIPT_SECRET ?? ''}`;

const sign = (payload) =>
  createHmac('sha256', key()).update(payload).digest('base64url');

const digest = (s) => createHash('sha256').update(String(s)).digest();

const safeEqual = (a, b) => timingSafeEqual(digest(a), digest(b));

export const isConfigured = () => Boolean(process.env.BAR_ADMIN_PASSWORD);

export const checkPassword = (password) =>
  isConfigured() && safeEqual(password ?? '', process.env.BAR_ADMIN_PASSWORD);

export const sessionCookie = () => {
  const exp = String(Date.now() + MAX_AGE * 1000);
  return {
    name: SESSION_COOKIE,
    value: `${exp}.${sign(exp)}`,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  };
};

export const isAdmin = async () => {
  if (!isConfigured()) return false;
  const value = (await cookies()).get(SESSION_COOKIE)?.value ?? '';
  const [exp, sig] = value.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp));
};
