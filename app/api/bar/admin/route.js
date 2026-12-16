import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { isAdmin } from '@/lib/bar/session';
import {
  BAR_TAG,
  BadRequest,
  SheetMismatch,
  getData,
  mutate,
} from '@/lib/bar/store';

const fail = (err) => {
  if (err instanceof BadRequest)
    return NextResponse.json({ error: err.message }, { status: 400 });
  if (err instanceof SheetMismatch)
    return NextResponse.json({ error: err.message }, { status: 409 });
  console.error('[bar/admin]', err);
  return NextResponse.json(
    { error: 'Não foi possível falar com a planilha. Tente de novo.' },
    { status: 502 }
  );
};

const unauthorized = () =>
  NextResponse.json({ error: 'Sessão expirada.' }, { status: 401 });

export const GET = async () => {
  if (!(await isAdmin())) return unauthorized();
  try {
    return NextResponse.json({ data: await getData({ fresh: true }) });
  } catch (err) {
    return fail(err);
  }
};

export const POST = async (request) => {
  if (!(await isAdmin())) return unauthorized();
  try {
    const body = await request.json().catch(() => null);
    const data = await mutate(body);
    revalidateTag(BAR_TAG);
    return NextResponse.json({ data });
  } catch (err) {
    return fail(err);
  }
};
