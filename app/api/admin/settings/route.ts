import { NextResponse } from 'next/server';
import { safe } from '@/lib/api';
import { revalidatePath, revalidateTag } from 'next/cache';
import { sanitizeSettings, writeSettings } from '@/lib/db';

export const PUT = safe(async (req: Request) => {
  const data = sanitizeSettings(await req.json().catch(() => null));
  if (typeof data === 'string') return NextResponse.json({ error: data }, { status: 400 });
  await writeSettings(data);
  revalidateTag('settings'); revalidatePath('/', 'layout');
  return NextResponse.json(data);
}, { admin: true });
