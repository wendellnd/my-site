import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  checkPassword,
  isConfigured,
  sessionCookie,
} from '@/lib/bar/session';

export const POST = async (request) => {
  if (!isConfigured())
    return NextResponse.json(
      { error: 'BAR_ADMIN_PASSWORD não configurada.' },
      { status: 503 }
    );
  const body = await request.json().catch(() => ({}));
  if (!checkPassword(body.password))
    return NextResponse.json({ error: 'Senha incorreta.' }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookie());
  return res;
};

export const DELETE = async () => {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
};
