import { NextResponse } from 'next/server';
import { clear, clientIp, hit, peek } from '@/lib/rate-limit';
import { COOKIE, adminPassword, cookieOptions, makeToken, passwordOk } from '@/lib/auth';

export async function POST(req: Request) {
  if (!adminPassword()) return NextResponse.json({ error: 'رمز پنل تنظیم نشده است. متغیر ADMIN_PASSWORD را در سرور بگذارید.' }, { status: 503 });
  const key = `login:${clientIp(req)}`;
  if ((await peek(key)) >= 5) return NextResponse.json({ error: 'تلاش‌های ناموفق زیاد بود. ۱۵ دقیقه بعد دوباره امتحان کنید.' }, { status: 429 });
  const { password } = await req.json().catch(() => ({ password: '' }));
  if (!(await passwordOk(String(password ?? '')))) {
    await hit(key, 15 * 60); // ۵ شکست در ۱۵ دقیقه ⇒ قفل موقت
    await new Promise((r) => setTimeout(r, 900)); // کند کردن حدس‌زدن رمز
    return NextResponse.json({ error: 'رمز اشتباه است.' }, { status: 401 });
  }
  await clear(key);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await makeToken(), cookieOptions(req));
  return res;
}
