import { NextResponse } from 'next/server';
import { safe } from '@/lib/api';
import { revalidatePath, revalidateTag } from 'next/cache';
import { mutate, sanitize, uniqueSlug } from '@/lib/db';

export const POST = safe(async (req: Request) => {
  const data = sanitize(await req.json().catch(() => null));
  if (typeof data === 'string') return NextResponse.json({ error: data }, { status: 400 });
  const product = await mutate((list) => {
    const p = { id: Math.max(0, ...list.map((x) => x.id)) + 1, ...data, slug: uniqueSlug(data.slug, list) };
    return { list: [...list, p], result: p };
  });
  revalidateTag('products'); revalidatePath('/', 'layout');
  return NextResponse.json(product, { status: 201 });
}, { admin: true });
