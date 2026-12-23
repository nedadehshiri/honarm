import { readProducts } from '@/lib/db';
import AdminList from '@/components/admin/AdminList';

export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  return <AdminList products={await readProducts()} />;
}
