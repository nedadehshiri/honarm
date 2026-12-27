import 'server-only';

// پایگاه‌داده Redis از طریق REST (Upstash). در Vercel با اتصال «Upstash Redis» از بخش Storage
// متغیرهای KV_REST_API_URL و KV_REST_API_TOKEN (یا UPSTASH_REDIS_REST_*) خودکار ساخته می‌شوند.
const URL_ = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

/** اگر true باشد، همه داده‌ها در Redis ذخیره می‌شوند و نه در فایل */
export const kvEnabled = !!(URL_ && TOKEN);

export async function kv(...args: (string | number)[]): Promise<any> {
  const res = await fetch(URL_!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(`Redis ${String(args[0])}: ${j.error ?? res.status}`);
  return j.result;
}

/** روی Vercel بدون Redis نمی‌شود چیزی ذخیره کرد (فایل‌سیستم فقط‌خواندنی است) */
export const storageProblem = (): string | null =>
  process.env.VERCEL && !kvEnabled
    ? 'ذخیره‌سازی دائمی تنظیم نشده است. در Vercel بخش Storage یک Upstash Redis بسازید و به پروژه وصل کنید، سپس دوباره Deploy کنید.'
    : null;
