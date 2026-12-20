import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="page" style={{ textAlign: 'center' }}>
      <h2>این صفحه پیدا نشد</h2>
      <p className="sub" style={{ margin: '1rem auto 2rem' }}>شاید آدرس را اشتباه وارد کرده‌اید یا محصول دیگر موجود نیست.</p>
      <Link className="btn solid" href="/shop">برگشت به فروشگاه</Link>
    </section>
  );
}
