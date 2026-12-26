import { notFound } from 'next/navigation';
import { findOrderByToken } from '@/lib/db';
import { paymentMode } from '@/lib/payment';
import { toman } from '@/lib/products';

export const dynamic = 'force-dynamic';

// درگاه آزمایشی؛ فقط وقتی فعال است که PAYMENT_MODE=mock یا در حالت توسعه و بدون شناسه زرین‌پال
export default async function MockGateway({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const token = (await searchParams).order ?? '';
  const order = paymentMode() === 'mock' && token ? await findOrderByToken(token) : null;
  if (!order) notFound();
  const q = `order=${order.token}&Authority=${order.payment.authority}`;
  return (
    <section className="page" style={{ maxWidth: 520, textAlign: 'center' }}>
      <h2>درگاه پرداخت آزمایشی</h2>
      <p className="sub" style={{ margin: '1rem auto' }}>این صفحه فقط برای تست است و پولی دریافت نمی‌شود. سفارش {order.number} به مبلغ {toman(order.total)}</p>
      <div className="cta" style={{ justifyContent: 'center' }}>
        <a className="btn solid" href={`/api/payment/callback?${q}&Status=OK`}>پرداخت موفق</a>
        <a className="btn ghost" style={{ color: 'var(--ink)', borderColor: 'var(--line)' }} href={`/api/payment/callback?${q}&Status=NOK`}>انصراف / ناموفق</a>
      </div>
    </section>
  );
}
