import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, verifyToken } from '@/lib/auth';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // جلوگیری از CSRF: درخواست‌های تغییر‌دهنده فقط از خود سایت پذیرفته می‌شوند
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.headers.get('origin');
    if (origin) {
      let host = '';
      try { host = new URL(origin).host; } catch {}
      const ok = [req.headers.get('host'), req.headers.get('x-forwarded-host')].filter(Boolean).includes(host);
      if (!ok) return NextResponse.json({ error: 'درخواست نامعتبر است.' }, { status: 403 });
    }
  }
  if (pathname === '/admin/login' || pathname === '/api/admin/login') return NextResponse.next();
  if (await verifyToken(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'ابتدا وارد شوید.' }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  url.search = '';
  return NextResponse.redirect(url);
}
export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] };
