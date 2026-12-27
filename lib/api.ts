import 'server-only';
import { NextResponse } from 'next/server';
import { storageProblem } from './kv';
import { COOKIE, verifyToken } from './auth';

const cookieOf = (req: Request, name: string) =>
  req.headers.get('cookie')?.split(/;\s*/).map((c) => c.split('=')).find(([k]) => k === name)?.slice(1).join('=');

/** هر خطای پیش‌بینی‌نشده به‌جای ۵۰۰ خالی، یک پیام JSON قابل‌نمایش می‌دهد و در لاگ سرور ثبت می‌شود */
export function safe<C>(fn: (req: Request, ctx: C) => Promise<Response>, opts: { admin?: boolean } = {}) {
  return async (req: Request, ctx: C) => {
    // مسیرهای مدیریت، جدا از middleware خودشان هم ورود را بررسی می‌کنند
    if (opts.admin && !(await verifyToken(cookieOf(req, COOKIE)))) return NextResponse.json({ error: 'ابتدا وارد شوید.' }, { status: 401 });
    try {
      return await fn(req, ctx);
    } catch (e) {
      console.error(`[${req.method} ${new URL(req.url).pathname}]`, e);
      const detail = storageProblem() ?? (opts.admin ? `خطای سرور: ${(e as Error).message}` : null);
      return NextResponse.json(
        { error: detail ?? 'ثبت در سرور انجام نشد. چند لحظه بعد دوباره تلاش کنید یا با ما تماس بگیرید.' },
        { status: 500 }
      );
    }
  };
}
