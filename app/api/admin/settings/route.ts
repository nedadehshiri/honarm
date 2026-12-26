import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { sanitizeSettings, writeSettings } from '@/lib/db';

export async function PUT(req: Request) {
  const data = sanitizeSettings(await req.json().catch(() => null));
  if (typeof data === 'string') return NextResponse.json({ error: data }, { status: 400 });
  await writeSettings(data);
  revalidateTag('settings'); revalidatePath('/', 'layout');
  return NextResponse.json(data);
}
