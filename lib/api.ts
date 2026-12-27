import 'server-only';
import { NextResponse } from 'next/server';
import { storageProblem } from './kv';

/** هر خطای پیش‌بینی‌نشده به‌جای ۵۰۰ خالی، یک پیام JSON قابل‌نمایش می‌دهد و در لاگ سرور ثبت می‌شود */
export function safe<C>(fn: (req: Request, ctx: C) => Promise<Response>, opts: { admin?: boolean } = {}) {
  return async (req: Request, ctx: C) => {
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
