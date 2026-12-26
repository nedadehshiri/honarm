'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function AdminBar({ fresh = 0 }: { fresh?: number }) {
  const path = usePathname();
  const router = useRouter();
  if (path === '/admin/login') return null;
  const out = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
  };
  return (
    <header className="adm-bar">
      <Link href="/admin" className="adm-logo">HONARM <small>پنل مدیریت</small></Link>
      <nav className="adm-nav">
        <Link href="/admin" className={path === '/admin' || path.startsWith('/admin/products') ? 'on' : ''}>محصولات</Link>
        <Link href="/admin/orders" className={path.startsWith('/admin/orders') ? 'on' : ''}>سفارش‌ها{fresh > 0 && <b className="adm-badge">{fresh.toLocaleString('fa-IR')}</b>}</Link>
        <Link href="/admin/settings" className={path.startsWith('/admin/settings') ? 'on' : ''}>تنظیمات</Link>
      </nav>
      <div>
        <a href="/" target="_blank" rel="noopener">مشاهده سایت</a>
        <button onClick={out}>خروج</button>
      </div>
    </header>
  );
}
