import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ProductView from '@/components/ProductView';
import ProductCard from '@/components/ProductCard';
import { getPublished } from '@/lib/db';
import { finalPrice } from '@/lib/products';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = async () => (await getPublished()).map((p) => ({ id: String(p.id) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = (await getPublished()).find((x) => x.id === Number(id));
  if (!p) return {};
  return { title: p.title, description: p.description.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim().slice(0, 160) || `${p.title}؛ دست‌ساز هنرم`, openGraph: { images: [p.images[0]] } };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const products = await getPublished();
  const p = products.find((x) => x.id === Number(id));
  if (!p) notFound();
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const price = finalPrice(p);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.title, image: p.images,
    ...(price != null && { offers: { '@type': 'Offer', priceCurrency: 'IRT', price, availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } }),
  };
  return (
    <section className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="crumb"><Link href="/">خانه</Link> / <Link href="/shop">فروشگاه</Link> / {p.title}</div>
      <ProductView p={p} />
      {related.length > 0 && (
        <div style={{ marginTop: '5rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>شمع‌های مشابه</h2>
          <div className="grid">{related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}</div>
        </div>
      )}
    </section>
  );
}
