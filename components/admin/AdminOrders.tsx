'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { STATUS_LABEL, type Order, type OrderStatus } from '@/lib/orders';
import { fa, toman } from '@/lib/products';
import { formatWeight } from '@/lib/shipping';

const FILTERS: { v: 'all' | 'active' | OrderStatus; l: string }[] = [
  { v: 'all', l: 'همه' }, { v: 'placed', l: 'ثبت‌شده (جدید)' }, { v: 'paid', l: 'پرداخت‌شده' }, { v: 'processing', l: 'در حال آماده‌سازی' },
  { v: 'shipped', l: 'ارسال‌شده' }, { v: 'delivered', l: 'تحویل‌شده' }, { v: 'pending', l: 'در انتظار پرداخت' }, { v: 'failed', l: 'ناموفق' },
];

export default function AdminOrders({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>('all');
  const [openId, setOpenId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const list = orders.filter((o) => filter === 'all' || o.status === filter);

  async function save(o: Order, status: string, trackingCode: string) {
    setBusy(true);
    await fetch(`/api/admin/orders/${o.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, trackingCode }) });
    setBusy(false); router.refresh();
  }

  return (
    <>
      <div className="adm-head"><div><h1>سفارش‌ها</h1><p>{fa(orders.length)} سفارش · {fa(orders.filter((o) => o.status === 'paid' || o.status === 'placed').length)} سفارش جدید منتظر رسیدگی</p></div></div>
      <div className="pills" style={{ marginBottom: '1rem' }}>
        {FILTERS.map((f) => <button key={f.v} className={`pill ${filter === f.v ? 'on' : ''}`} onClick={() => setFilter(f.v)}>{f.l}</button>)}
      </div>
      <div className="adm-rows">
        {list.length === 0 && <div className="adm-empty">سفارشی وجود ندارد.</div>}
        {list.map((o) => (
          <div key={o.id} className="adm-ord">
            <button className="adm-ordh" onClick={() => setOpenId(openId === o.id ? null : o.id)} aria-expanded={openId === o.id}>
              <b>{o.number}</b>
              <span>{o.customer.firstName} {o.customer.lastName}</span>
              <span>{new Date(o.createdAt).toLocaleString('fa-IR', { dateStyle: 'short', timeStyle: 'short' })}</span>
              <span>{toman(o.total)}</span>
              <em className={`st st-${o.status}`} data-new={o.status === 'placed' || o.status === 'paid'}>{STATUS_LABEL[o.status]}</em>
            </button>
            {openId === o.id && (
              <div className="adm-ordb">
                <div><h4>تحویل‌گیرنده</h4><p>{o.customer.firstName} {o.customer.lastName}<br /><a href={`tel:${o.customer.phone}`} dir="ltr">{o.customer.phone}</a> · <a href={`https://wa.me/98${o.customer.phone.slice(1)}`} target="_blank" rel="noopener">واتساپ</a></p><p style={{ whiteSpace: 'pre-line' }}>{o.customer.address}</p></div>
                <div>
                  <h4>اقلام</h4>
                  {o.lines.map((l, i) => <p key={i}>{l.title}{l.variant ? ` · ${l.variant}` : ''}{l.color ? ` · رنگ ${l.color}` : ''} × {fa(l.qty)} — {toman(l.unitPrice * l.qty)}</p>)}
                  <p><b>ارسال:</b> {o.shipping.title} — {toman(o.shipping.cost)} · وزن {formatWeight(o.shipping.totalGrams)}</p>
                  <p><b>جمع کل:</b> {toman(o.total)}{o.payment.refId ? ` · کد پرداخت ${o.payment.refId}` : ''}</p>
                </div>
                <form onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); save(o, String(d.get('status')), String(d.get('tracking') ?? '')); }} className="adm-ordf">
                  <label>وضعیت<select name="status" defaultValue={o.status}>{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                  <label>کد رهگیری مرسوله<input name="tracking" defaultValue={o.trackingCode ?? ''} dir="ltr" /></label>
                  <button className="adm-btn" disabled={busy}>ذخیره</button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
