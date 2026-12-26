import type { Metadata } from 'next';
import AdminBar from '@/components/admin/AdminBar';
import { readOrders } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: { absolute: 'پنل مدیریت هنرم' }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const fresh = (await readOrders()).filter((o) => o.status === 'placed' || o.status === 'paid').length;
  return (
    <div className="adm">
      <AdminBar fresh={fresh} />
      <div className="adm-body">{children}</div>
    </div>
  );
}
