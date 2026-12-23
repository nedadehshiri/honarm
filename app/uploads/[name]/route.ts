import { promises as fs } from 'fs';
import path from 'path';
import { UPLOAD_DIR } from '@/lib/db';

// تصاویر آپلودشده از پنل در data/uploads ذخیره می‌شوند (public بعد از build تغییر نمی‌کند)
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[\w\-]+\.webp$/.test(name)) return new Response('Not found', { status: 404 });
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
