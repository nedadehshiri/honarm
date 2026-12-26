import type { Metadata } from 'next';
import ShopGrid from '../../components/ShopGrid';

export const metadata: Metadata = { title: 'فروشگاه', description: 'همه شمع‌های دست‌ساز هنرم؛ شیشه‌ای، فانتزی، گل و روبیک و پک‌های هدیه.' };

export default function Shop() {
  return (
    <section className="page">
      <h2>فروشگاه هنرم</h2>
      <p className="sub">شمع‌های دست‌ساز را بر اساس نوع ببینید.</p>
      <ShopGrid />
    </section>
  );
}
