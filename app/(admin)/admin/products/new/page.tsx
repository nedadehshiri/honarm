import { requireAdminPage } from '@/lib/admin-guard';
import { readProducts } from '@/lib/db';
import ProductForm from '@/components/admin/ProductForm';
import { categoriesOf } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function NewProduct() {
  await requireAdminPage();
  return <ProductForm categories={categoriesOf(await readProducts()).slice(1)} />;
}
