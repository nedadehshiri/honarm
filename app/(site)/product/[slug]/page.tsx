import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import ProductView from '@/components/ProductView';
import ProductCard from '@/components/ProductCard';
import { getPublished } from '@/lib/db';
import { displayPrice, productHref, productPublicPath, safeDecode, type Product } from '@/lib/products';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => (await getPublished()).map((p) => ({ slug: p.slug }));

/** با نامک پیدا می‌کند؛ لینک‌های قدیمی عددی (/product/64 یا ?p=64) به آدرس نامکی منتقل می‌شوند */
async function resolve(param: string): Promise<Product | null> {
  const products = await getPublished();
  const slug = safeDecode(param);
  const hit = products.find((p) => p.slug === slug);
  if (hit) return hit;
  if (/^\d+$/.test(slug)) {
    const byId = products.find((p) => p.id === Number(slug));
    if (byId) permanentRedirect(productHref(byId));
  }
  return null;
}

// ترب و گوگل قیمت را مثل سایت وردپرسی قبلی (ووکامرس با واحد ریال) می‌خوانند
const rial = (toman: number) => toman * 10;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await resolve((await params).slug);
  if (!p) return {};
  const desc = p.description.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim().slice(0, 160) || `${p.title}؛ شمع دست‌ساز هنرم`;
  const price = displayPrice(p);
  return {
    title: p.title,
    description: desc,
    alternates: { canonical: productPublicPath(p) },
    openGraph: { title: p.title, description: desc, type: 'website', url: productPublicPath(p), images: p.images[0] ? [{ url: p.images[0] }] : [] },
    other: {
      ...(price != null && { 'product:price:amount': String(rial(price)), 'product:price:currency': 'IRR' }),
      'product:availability': p.inStock ? 'instock' : 'out of stock',
      product_id: String(p.id),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await resolve((await params).slug);
  if (!p) notFound();
  const products = await getPublished();
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const price = displayPrice(p);
  const origin = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://honarm.ir').replace(/\/$/, '');
  const url = origin + productPublicPath(p);
  const availability = p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', '@id': url, name: p.title, sku: String(p.id), productID: String(p.id), url,
    image: p.images.map((i) => origin + i), brand: { '@type': 'Brand', name: 'هنرم' },
    description: p.description.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim().slice(0, 300) || p.title,
    ...(price != null && {
      offers: {
        '@type': 'Offer', url, priceCurrency: 'IRR', price: rial(price), availability, itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', name: 'هنرم' },
      },
    }),
  };
  return (
    <section className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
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
