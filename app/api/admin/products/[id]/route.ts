import { NextResponse } from 'next/server';
import { safe } from '@/lib/api';
import { revalidatePath, revalidateTag } from 'next/cache';
import { mutate, removeUploads, sanitize, slugTaken } from '@/lib/db';
import type { Product } from '@/lib/products';

type Ctx = { params: Promise<{ id: string }> };
const done = () => { revalidateTag('products'); revalidatePath('/', 'layout'); };

export const PUT = safe(async (req: Request, { params }: Ctx) => {
  const id = Number((await params).id);
  const data = sanitize(await req.json().catch(() => null));
  if (typeof data === 'string') return NextResponse.json({ error: data }, { status: 400 });
  const out = await mutate<{ p: Product; dropped: string[] } | 'slug' | null>((list) => {
    const old = list.find((p) => p.id === id);
    if (!old) return { list, result: null };
    if (slugTaken(data.slug, list, id)) return { list, result: 'slug' };
    const p = { id, ...data };
    return { list: list.map((x) => (x.id === id ? p : x)), result: { p, dropped: old.images.filter((i) => !data.images.includes(i)) } };
  });
  if (!out) return NextResponse.json({ error: 'محصول پیدا نشد.' }, { status: 404 });
  if (out === 'slug') return NextResponse.json({ error: 'این آدرس صفحه قبلاً برای محصول دیگری استفاده شده است.' }, { status: 400 });
  await removeUploads(out.dropped);
  done();
  return NextResponse.json(out.p);
}, { admin: true });

export const DELETE = safe(async (_: Request, { params }: Ctx) => {
  const id = Number((await params).id);
  const gone = await mutate((list) => {
    const old = list.find((p) => p.id === id);
    return { list: list.filter((p) => p.id !== id), result: old ?? null };
  });
  if (!gone) return NextResponse.json({ error: 'محصول پیدا نشد.' }, { status: 404 });
  await removeUploads(gone.images);
  done();
  return NextResponse.json({ ok: true });
}, { admin: true });
