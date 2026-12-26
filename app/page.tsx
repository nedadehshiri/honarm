import Link from 'next/link';
import Hero from '../components/Hero';
import ShopGrid from '../components/ShopGrid';
import { products } from '../lib/products';

const words = ['دست‌ساز', 'با عشق', 'نور گرم', 'مناسب هدیه', 'هنرِ دست', 'یلدا مبارک'];

export default function Home() {
  const hero = products.find((p) => p.title === 'شمع انار') ?? products[0];
  return (
    <>
      <Hero image={hero.images[0]} alt={hero.title} />
      <div className="marq" aria-hidden>
        <div>{[...words, ...words].map((w, i) => <span key={i}>✦ {w}</span>)}</div>
      </div>

      <section id="shop">
        <h2>تازه‌ترین شمع‌ها</h2>
        <p className="sub">همه محصولات دست‌ساز و محدودند. روی هر شمع بزنید تا از نزدیک ببینید.</p>
        <div style={{ height: '2rem' }} />
        <ShopGrid limit={8} filters={false} />
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link className="btn solid" href="/shop">دیدن همه ۴۳ شمع</Link>
        </div>
      </section>

      <section id="story" className="story">
        <div>
          <h2>هنرِ دست، در هر جزئیات</h2>
          <p className="sub" style={{ marginTop: '1rem' }}>هنرم از عشق به هنر دست‌ساز شروع شد؛ از باوری ساده که یک شمع زیبا می‌تواند حال‌وهوای یک خانه را عوض کند. هر محصول حاصل زمان، دقت و توجه به جزئیات است.</p>
          <div className="vals">
            <div><b>دست‌ساز</b>هیچ دو شمعی کاملاً مثل هم نیستند.</div>
            <div><b>مناسب هدیه</b>پک‌های آماده برای مناسبت‌های خاص.</div>
            <div><b>فانتزی تا کلاسیک</b>از شمع خرس و روح تا استوانه‌های ساده.</div>
          </div>
        </div>
        <div className="quote">هنرم؛ ساخته‌شده با عشق،<br />برای لحظه‌های خاص شما<small>— هنرم</small></div>
      </section>

      <section className="contact" id="contact">
        <h2>با ما در تماس باشید</h2>
        <p style={{ opacity: 0.85, marginTop: '.6rem' }}>برای ثبت سفارش، پیگیری خرید یا سفارش‌های خاص، پیام بدهید.</p>
        <div className="row">
          <a className="btn" href="tel:09128079663">۰۹۱۲۸۰۷۹۶۶۳</a>
          <a className="btn ghost" href="https://wa.me/989128079663">واتساپ</a>
          <a className="btn ghost" href="https://instagram.com/honarm.ir">اینستاگرام honarm.ir</a>
        </div>
      </section>
    </>
  );
}
