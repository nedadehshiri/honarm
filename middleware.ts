import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, verifyToken } from '@/lib/auth';

export async function middleware(req: NextRequest) {
  const raw = req.nextUrl.pathname;
  // آدرس‌های وردپرسی قبلی اسلش آخر دارند. به‌جای ریدایرکت (که ترب و گوگل را گیج می‌کند)،
  // هر دو شکلِ با اسلش و بدون اسلش مستقیم و با کد ۲۰۰ جواب داده می‌شوند.
  const pathname = raw.length > 1 && raw.endsWith('/') ? raw.replace(/\/+$/, '') || '/' : raw;
  const strip = () => {
    if (pathname === raw) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = pathname;
    return NextResponse.rewrite(url);
  };

  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/') || pathname.startsWith('/api/admin/');
  if (!isAdmin) return strip();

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
  if (pathname === '/admin/login' || pathname === '/api/admin/login') return strip();
  if (await verifyToken(req.cookies.get(COOKIE)?.value)) return strip();
  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'ابتدا وارد شوید.' }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  url.search = '';
  return NextResponse.redirect(url);
}

// همه مسیرها به‌جز فایل‌های استاتیک (هر مسیری که نقطه دارد، مثل .webp و .xml)
export const config = { matcher: ['/((?!_next/|favicon.ico|.*\\..*).*)'] };
