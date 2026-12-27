import { requireAdminPage } from '@/lib/admin-guard';
import { readSettings } from '@/lib/db';
import AdminSettings from '@/components/admin/AdminSettings';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  await requireAdminPage();
  return <AdminSettings initial={await readSettings()} />;
}
