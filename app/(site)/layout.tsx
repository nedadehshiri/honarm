import Shell from '@/components/Shell';
import Footer from '@/components/Footer';
import { getPublished } from '@/lib/db';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const products = await getPublished();
  return (
    <>
      <Shell products={products}>{children}</Shell>
      <Footer />
    </>
  );
}
