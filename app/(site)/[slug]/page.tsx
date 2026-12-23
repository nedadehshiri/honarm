import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import pages from '@/data/pages.json';
import { SITE } from '@/lib/site';

type Slug = keyof typeof pages;
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(pages).map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pages[(await params).slug as Slug];
  return page ? { title: page.title } : {};
}

export default async function StaticPage({ params }: Props) {
  const slug = (await params).slug as Slug;
  const page = pages[slug];
  if (!page) notFound();
  return (
    <section className="page doc">
      {slug === 'contact' && (
        <div className="ccards">
          <a href={`tel:${SITE.phone}`}><small>تلفن</small><b>{SITE.phoneDisplay}</b></a>
          <a href={SITE.whatsapp} target="_blank" rel="noopener"><small>واتساپ</small><b>{SITE.phoneDisplay}</b></a>
          <a href={SITE.instagram} target="_blank" rel="noopener"><small>اینستاگرام</small><b>honarm.ir</b></a>
          <a href={`mailto:${SITE.email}`}><small>ایمیل</small><b>{SITE.email}</b></a>
        </div>
      )}
      {/* متن این صفحه‌ها از بک‌آپ سایت قدیمی هنرم آمده و محتوای مورد اعتماد خودتان است */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
    </section>
  );
}
