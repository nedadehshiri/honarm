import { requireAdminPage } from '@/lib/admin-guard';
import { notFound } from 'next/navigation';
import { readProducts } from '@/lib/db';
import ProductForm from '@/components/admin/ProductForm';
import { categoriesOf } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const list = await readProducts();
  const product = list.find((p) => p.id === Number(id));
  if (!product) notFound();
  return <ProductForm product={product} categories={categoriesOf(list).slice(1)} />;
}
