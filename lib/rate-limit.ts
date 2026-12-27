import 'server-only';
import { kv, kvEnabled } from './kv';

// شمارنده در Redis (اگر وصل باشد، بین همه سرورها مشترک است) وگرنه در حافظه همین سرور
const mem = new Map<string, { n: number; reset: number }>();

export async function hit(key: string, windowSec: number): Promise<number> {
  try {
    if (kvEnabled) {
      const k = 'honarm:rl:' + key;
      const n = Number(await kv('INCR', k));
      if (n === 1) await kv('EXPIRE', k, windowSec);
      return n;
    }
  } catch (e) {
    console.error('rate-limit store error (allowing request):', e);
    return 0;
  }
  const now = Date.now();
  if (mem.size > 5000) for (const [k, v] of mem) if (v.reset < now) mem.delete(k);
  const e = mem.get(key);
  if (!e || e.reset < now) { mem.set(key, { n: 1, reset: now + windowSec * 1000 }); return 1; }
  return ++e.n;
}

export async function peek(key: string): Promise<number> {
  try {
    if (kvEnabled) return Number((await kv('GET', 'honarm:rl:' + key)) ?? 0);
  } catch { return 0; }
  const e = mem.get(key);
  return e && e.reset > Date.now() ? e.n : 0;
}

export async function clear(key: string) {
  try { if (kvEnabled) await kv('DEL', 'honarm:rl:' + key); } catch {}
  mem.delete(key);
}

/** آی‌پی مشتری: هدرهایی که خود پلتفرم/پروکسی می‌گذارد */
export function clientIp(req: Request) {
  const h = req.headers;
  return h.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}
