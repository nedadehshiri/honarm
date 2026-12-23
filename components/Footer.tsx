import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <div className="foot-brand">
          <Link className="logo" href="/">HONARM</Link>
          <p>شمع‌های دست‌ساز؛ ساخته‌شده با عشق، برای لحظه‌های خاص شما.</p>
          <a href={`tel:${SITE.phone}`}>{SITE.phoneDisplay}</a>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </div>
        <nav aria-label="اطلاعات فروشگاه">
          <h4>اطلاعات فروشگاه</h4>
          <Link href="/about">درباره ما</Link>
          <Link href="/contact">تماس با ما</Link>
          <Link href="/shop">فروشگاه</Link>
        </nav>
        <nav aria-label="قوانین">
          <h4>قوانین و مقررات</h4>
          <Link href="/terms">قوانین و شرایط خرید</Link>
          <Link href="/refund">قوانین عودت و مرجوعی</Link>
          <Link href="/privacy">سیاست حفظ حریم خصوصی</Link>
        </nav>
        <div className="foot-trust">
          <h4>نماد اعتماد</h4>
          <a referrerPolicy="origin" target="_blank" rel="noopener" href={SITE.enamad.href} className="enamad">
            {/* تصویر از سرور اینماد لود می‌شود و باید همان تگ img بماند */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img referrerPolicy="origin" src={SITE.enamad.img} alt="نماد اعتماد الکترونیکی" style={{ cursor: 'pointer' }} {...{ code: SITE.enamad.code }} />
          </a>
        </div>
      </div>
      <div className="foot-bar">© هنرم · honarm.ir · همه حقوق محفوظ است</div>
    </footer>
  );
}
