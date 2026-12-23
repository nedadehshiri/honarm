import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { randomBytes } from 'crypto';
import sharp from 'sharp';
import { UPLOAD_DIR } from '@/lib/db';

export const runtime = 'nodejs';
const MAX = 12 * 1024 * 1024;

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const files = (form?.getAll('files') ?? []).filter((f): f is File => f instanceof File);
  if (!files.length) return NextResponse.json({ error: 'فایلی انتخاب نشده است.' }, { status: 400 });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const urls: string[] = [];
  for (const f of files) {
    if (f.size > MAX) return NextResponse.json({ error: `«${f.name}» بیشتر از ۱۲ مگابایت است.` }, { status: 400 });
    try {
      const buf = await sharp(Buffer.from(await f.arrayBuffer())).rotate().resize({ width: 900, height: 1100, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
      const name = `${Date.now().toString(36)}-${randomBytes(4).toString('hex')}.webp`;
      await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
      urls.push(`/uploads/${name}`);
    } catch {
      return NextResponse.json({ error: `«${f.name}» قابل پردازش نیست.` }, { status: 400 });
    }
  }
  return NextResponse.json({ urls });
}
