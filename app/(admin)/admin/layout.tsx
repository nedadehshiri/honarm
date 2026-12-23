import type { Metadata } from 'next';
import AdminBar from '@/components/admin/AdminBar';

export const metadata: Metadata = { title: { absolute: 'پنل مدیریت هنرم' }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="adm">
      <AdminBar />
      <div className="adm-body">{children}</div>
    </div>
  );
}
