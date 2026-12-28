import type { MetadataRoute } from 'next';
import { getPublished } from '@/lib/db';
import { productPublicPath } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://honarm.ir').replace(/\/$/, '');
  const fixed = ['', '/shop', '/about', '/contact', '/terms', '/refund', '/privacy'].map((p) => ({ url: origin + p, changeFrequency: 'weekly' as const }));
  const products = (await getPublished()).map((p) => ({ url: origin + productPublicPath(p), changeFrequency: 'weekly' as const, priority: 0.8 }));
  return [...fixed, ...products];
}
