import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { mutate, removeUploads, sanitize } from '@/lib/db';

type Ctx = { params: Promise<{ id: string }> };
const done = () => { revalidateTag('products'); revalidatePath('/', 'layout'); };

export async function PUT(req: Request, { params }: Ctx) {
  const id = Number((await params).id);
  const data = sanitize(await req.json().catch(() => null));
  if (typeof data === 'string') return NextResponse.json({ error: data }, { status: 400 });
  const out = await mutate((list) => {
    const old = list.find((p) => p.id === id);
    if (!old) return { list, result: null };
    const p = { id, ...data };
    return { list: list.map((x) => (x.id === id ? p : x)), result: { p, dropped: old.images.filter((i) => !data.images.includes(i)) } };
  });
  if (!out) return NextResponse.json({ error: 'محصول پیدا نشد.' }, { status: 404 });
  await removeUploads(out.dropped);
  done();
  return NextResponse.json(out.p);
}

export async function DELETE(_: Request, { params }: Ctx) {
  const id = Number((await params).id);
  const gone = await mutate((list) => {
    const old = list.find((p) => p.id === id);
    return { list: list.filter((p) => p.id !== id), result: old ?? null };
  });
  if (!gone) return NextResponse.json({ error: 'محصول پیدا نشد.' }, { status: 404 });
  await removeUploads(gone.images);
  done();
  return NextResponse.json({ ok: true });
}
