import { NextResponse } from 'next/server';
import { COOKIE, adminPassword, cookieOptions, makeToken, passwordOk } from '@/lib/auth';

export async function POST(req: Request) {
  if (!adminPassword()) return NextResponse.json({ error: 'رمز پنل تنظیم نشده است. متغیر ADMIN_PASSWORD را در سرور بگذارید.' }, { status: 503 });
  const { password } = await req.json().catch(() => ({ password: '' }));
  if (!(await passwordOk(String(password ?? '')))) {
    await new Promise((r) => setTimeout(r, 900)); // کند کردن حدس‌زدن رمز
    return NextResponse.json({ error: 'رمز اشتباه است.' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await makeToken(), cookieOptions(req));
  return res;
}
