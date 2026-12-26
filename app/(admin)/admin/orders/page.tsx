import { readOrders } from '@/lib/db';
import AdminOrders from '@/components/admin/AdminOrders';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  return <AdminOrders orders={(await readOrders()).slice().reverse()} />;
}
