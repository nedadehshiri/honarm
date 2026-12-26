import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { findOrderByToken, getSettings } from '@/lib/db';
import { STATUS_LABEL } from '@/lib/orders';
import { fa, toman } from '@/lib/products';
import { formatWeight } from '@/lib/shipping';
import { SITE } from '@/lib/site';
import ClearCart from '@/components/ClearCart';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'سفارش شما', robots: { index: false, follow: false } };

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const order = await findOrderByToken(token);
  if (!order) notFound();
  const settings = await getSettings();
  const placed = order.status === 'placed';
  const paid = !['pending', 'failed'].includes(order.status);
  const date = new Date(order.createdAt).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <section className="page doc ty">
      {paid && <ClearCart />}
      <div className={`ty-hero ${paid ? 'ok' : 'bad'}`}>
        <div className="ty-icon" aria-hidden>{paid ? '✓' : '!'}</div>
        {placed ? (
          <>
            <h2>{order.customer.firstName} عزیز، سفارش شما ثبت شد</h2>
            <p>از اعتماد شما سپاسگزاریم. اطلاعات سفارش را همین‌جا می‌بینید و ما به‌زودی با شما هماهنگ می‌کنیم.</p>
          </>
        ) : paid ? (
          <>
            <h2>{order.customer.firstName} عزیز، از خرید شما سپاسگزاریم</h2>
            <p>پرداخت شما با موفقیت انجام شد و سفارشتان ثبت شد. به‌زودی شمع‌هایتان را با عشق آماده و ارسال می‌کنیم.</p>
          </>
        ) : order.status === 'pending' ? (
          <>
            <h2>در انتظار تأیید پرداخت</h2>
            <p>هنوز پرداختی برای این سفارش تأیید نشده است. اگر مبلغ از حساب شما کسر شده، با ما تماس بگیرید و شماره سفارش را بگویید.</p>
          </>
        ) : (
          <>
            <h2>پرداخت انجام نشد</h2>
            <p>پرداخت ناموفق بود یا لغو شد. اگر مبلغی از حساب شما کسر شده، تا ۷۲ ساعت به حساب‌تان بازمی‌گردد. می‌توانید دوباره سفارش دهید.</p>
            <Link className="btn solid" href="/checkout" style={{ marginTop: '1rem' }}>بازگشت به سبد و تلاش دوباره</Link>
          </>
        )}
      </div>

      {placed && settings.payment.instructions && (
        <div className="ty-box ty-pay">
          <h3>نحوه پرداخت</h3>
          <p style={{ whiteSpace: 'pre-line' }}>{settings.payment.instructions}</p>
          <p className="minnote">مبلغ قابل پرداخت: <b>{toman(order.total)}</b> · شماره سفارش: <b>{order.number}</b></p>
        </div>
      )}

      <div className="ty-grid">
        <div className="ty-card"><small>شماره سفارش</small><b>{order.number}</b></div>
        <div className="ty-card"><small>وضعیت</small><b>{STATUS_LABEL[order.status]}</b></div>
        <div className="ty-card"><small>تاریخ ثبت</small><b>{date}</b></div>
        {order.payment.refId && <div className="ty-card"><small>کد پیگیری پرداخت</small><b>{String(order.payment.refId)}</b></div>}
        {order.trackingCode && <div className="ty-card"><small>کد رهگیری مرسوله</small><b>{order.trackingCode}</b></div>}
      </div>

      <div className="ty-box">
        <h3>اطلاعات تحویل‌گیرنده</h3>
        <p><b>{order.customer.firstName} {order.customer.lastName}</b> · {order.customer.phone.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])}</p>
        <p style={{ whiteSpace: 'pre-line' }}>{order.customer.address}</p>
      </div>

      <div className="ty-box">
        <h3>اقلام سفارش</h3>
        {order.lines.map((l, i) => (
          <div key={i} className="ty-line">
            <span>
              <b>{l.title}</b>
              <small>{l.variant && <>{l.variant} · </>}{l.color && <><i style={{ background: l.colorHex }} />{l.color} · </>}{fa(l.qty)} عدد</small>
            </span>
            <span>{toman(l.unitPrice * l.qty)}</span>
          </div>
        ))}
        <dl className="co-sum">
          <div><dt>جمع محصولات</dt><dd>{toman(order.subtotal)}</dd></div>
          <div><dt>روش ارسال: {order.shipping.title}</dt><dd>{toman(order.shipping.cost)}</dd></div>
          <div className="t"><dt>مبلغ کل</dt><dd>{toman(order.total)}</dd></div>
        </dl>
        <p className="minnote">وزن تقریبی مرسوله: {formatWeight(order.shipping.totalGrams)} (شامل بسته‌بندی)</p>
      </div>

      <p className="ty-foot">برای پیگیری سفارش، شماره سفارش را در واتساپ <a href={SITE.whatsapp}>{SITE.phoneDisplay}</a> برای ما بفرستید.<Link href="/shop">بازگشت به فروشگاه</Link></p>
    </section>
  );
}
