import Shell from '@/components/Shell';
import Footer from '@/components/Footer';
import { getPublished, getSettings } from '@/lib/db';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [products, settings] = await Promise.all([getPublished(), getSettings()]);
  return (
    <>
      <Shell products={products} settings={settings}>{children}</Shell>
      <Footer />
    </>
  );
}
