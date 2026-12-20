import type { Metadata, Viewport } from 'next';
import Shell from '../components/Shell';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://honarm.ir'),
  title: { default: 'هنرم | شمع‌های دست‌ساز', template: '%s | هنرم' },
  description: 'هنرم؛ جایی برای لمس هنر. شمع‌های دست‌ساز، دکوراتیو و مناسب هدیه.',
  openGraph: { title: 'هنرم', description: 'شمع‌های دست‌ساز هنرم', locale: 'fa_IR', type: 'website' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#6e0718' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Vazirmatn:wght@300;400;600;800&family=Cormorant+Garamond:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Shell>{children}</Shell>
        <footer>© هنرم · honarm.ir · ساخته‌شده با عشق</footer>
      </body>
    </html>
  );
}
