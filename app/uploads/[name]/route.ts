import { readImage } from '@/lib/db';

// تصاویر آپلودشده از پنل (در فایل یا Redis) از اینجا سرو می‌شوند
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[\w\-]+\.webp$/.test(name)) return new Response('Not found', { status: 404 });
  const buf = await readImage(name);
  if (!buf) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' } });
}
