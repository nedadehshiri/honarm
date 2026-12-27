import type { Metadata } from 'next';
import AdminBar from '@/components/admin/AdminBar';
import { readOrders } from '@/lib/db';
import { storageProblem } from '@/lib/kv';
import { isAdmin } from '@/lib/admin-guard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: { absolute: 'پنل مدیریت هنرم' }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAdmin();
  const problem = authed ? storageProblem() : null;
  const weak = authed && process.env.NODE_ENV === 'production' && !process.env.ADMIN_SECRET
    ? 'متغیر ADMIN_SECRET تنظیم نشده است. یک رشته تصادفی طولانی (۳۲ کاراکتر یا بیشتر) برای آن بگذارید تا کوکی ورود امن‌تر امضا شود.' : null;
  const fresh = !authed || problem ? 0 : (await readOrders()).filter((o) => o.status === 'placed' || o.status === 'paid').length;
  return (
    <div className="adm">
      <AdminBar fresh={fresh} />
      {problem && <div className="adm-err" role="alert" style={{ margin: '1rem clamp(1rem,4vw,3rem) 0' }}>⚠ {problem}</div>}
      {weak && <div className="adm-err" role="alert" style={{ margin: '1rem clamp(1rem,4vw,3rem) 0' }}>⚠ {weak}</div>}
      <div className="adm-body">{children}</div>
    </div>
  );
}
