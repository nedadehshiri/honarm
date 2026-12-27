'use client';
import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart, useHydrated } from '@/lib/cart';
import { fa, toman, unitPrice, unitWeight } from '@/lib/products';
import { formatWeight, isTehran, shippingOptions } from '@/lib/shipping';
import { useProducts, useSettings } from './ProductsContext';

export default function CheckoutForm() {
  const hydrated = useHydrated();
  const products = useProducts();
  const settings = useSettings();
  const lines = useCart((s) => s.lines);
  const [f, setF] = useState({ firstName: '', lastName: '', phone: '', address: '' });
  const [ship, setShip] = useState('');
  const [terms, setTerms] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => lines.flatMap((l) => {
    const p = products.find((x) => x.id === l.id);
    const price = p ? unitPrice(p, l.variant) : null;
    return p && price != null ? [{ l, p, price, grams: unitWeight(p, l.variant) }] : [];
  }), [lines, products]);
  const subtotal = rows.reduce((a, r) => a + r.price * r.l.qty, 0);
  const grams = rows.reduce((a, r) => a + r.grams * r.l.qty, 0);
  const { weight, options } = shippingOptions(grams, f.address, settings);
  const chosen = options.find((o) => o.key === ship) ?? null;
  const total = subtotal + (chosen?.cost ?? 0);
  const tooLow = subtotal < settings.minOrder;
  const manual = settings.payment.mode === 'manual';

  // اگر روش انتخاب‌شده با آدرس/وزن جدید سازگار نبود، انتخاب پاک می‌شود
  useEffect(() => { if (ship && !options.some((o) => o.key === ship)) setShip(''); }, [ship, options]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    if (!chosen) { setErr('روش ارسال را انتخاب کنید.'); return; }
    if (!terms) { setErr('برای ادامه باید قوانین و شرایط خرید را بپذیرید.'); return; }
    setBusy(true);
    try {
      const r = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lines: rows.map(({ l }) => ({ id: l.id, qty: l.qty, color: l.color, variant: l.variant })), customer: f, shippingKey: chosen.key }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.url) { window.location.href = j.url; return; }
      setErr(j.error ?? `ثبت سفارش انجام نشد (کد خطا ${r.status}). لطفاً دوباره تلاش کنید یا با ما تماس بگیرید.`);
    } catch {
      setErr('ارتباط با سرور برقرار نشد. اینترنت خود را بررسی کنید و دوباره تلاش کنید.');
    }
    setBusy(false);
  }

  if (!hydrated) return <div className="empty">در حال بارگذاری…</div>;
  if (rows.length === 0)
    return <div className="empty">سبد خرید شما خالی است.<br /><br /><Link className="btn solid" href="/shop">رفتن به فروشگاه</Link></div>;

  return (
    <form className="co" onSubmit={submit}>
      <div className="co-main">
        <fieldset>
          <legend>اطلاعات تحویل‌گیرنده</legend>
          <div className="co-two">
            <label>نام<input value={f.firstName} onChange={set('firstName')} required autoComplete="given-name" maxLength={60} /></label>
            <label>نام خانوادگی<input value={f.lastName} onChange={set('lastName')} required autoComplete="family-name" maxLength={60} /></label>
          </div>
          <label>شماره تلفن همراه<input value={f.phone} onChange={set('phone')} required inputMode="tel" autoComplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" dir="ltr" style={{ textAlign: 'right' }} /></label>
          <label>آدرس دقیق
            <textarea value={f.address} onChange={set('address')} required rows={4} minLength={10} maxLength={600} placeholder="استان، شهر، خیابان، پلاک، واحد و کد پستی" />
            <small>نام شهر را در ابتدای آدرس بنویسید؛ مثلاً «تهران، …». پیک تهران فقط برای آدرس‌های شهر تهران نمایش داده می‌شود.</small>
          </label>
        </fieldset>

        <fieldset>
          <legend>روش ارسال</legend>
          <p className="co-w">وزن تقریبی مرسوله: <b>{formatWeight(weight.total)}</b> <span>(محصولات {formatWeight(weight.products)} + بسته‌بندی {formatWeight(weight.packaging)})</span></p>
          {options.length === 0 && <p className="minnote warn">در حال حاضر روش ارسالی برای این سفارش در دسترس نیست. با ما تماس بگیرید.</p>}
          <div className="co-ship">
            {options.map((o) => (
              <label key={o.key} className={ship === o.key ? 'on' : ''}>
                <input type="radio" name="ship" checked={ship === o.key} onChange={() => setShip(o.key)} />
                <span>{o.title}</span><b>{toman(o.cost)}</b>
              </label>
            ))}
          </div>
          {f.address.length > 0 && !isTehran(f.address) && <small className="minnote">پیک تهران برای این آدرس فعال نیست.</small>}
        </fieldset>

        <label className="co-terms"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} /> <span>قوانین و شرایط خرید را <Link href="/terms" target="_blank">خوانده‌ام</Link> و می‌پذیرم.</span></label>
      </div>

      <aside className="co-side">
        <h3>خلاصه سفارش</h3>
        <div className="co-lines">
          {rows.map(({ l, p, price }) => {
            const hex = settings.colors.find((c) => c.name === l.color)?.hex;
            return (
              <div key={l.key} className="co-line">
                <div className="t"><Image src={p.images[0]} alt="" fill sizes="56px" /></div>
                <div>
                  <b>{p.title}</b>
                  <small>{l.variant && <>{l.variant} · </>}{l.color && <><i style={{ background: hex }} />{l.color} · </>}{fa(l.qty)} عدد</small>
                </div>
                <span>{toman(price * l.qty)}</span>
              </div>
            );
          })}
        </div>
        <dl className="co-sum">
          <div><dt>جمع محصولات</dt><dd>{toman(subtotal)}</dd></div>
          <div><dt>هزینه ارسال</dt><dd>{chosen ? toman(chosen.cost) : 'پس از انتخاب روش ارسال'}</dd></div>
          <div className="t"><dt>مبلغ قابل پرداخت</dt><dd>{toman(total)}</dd></div>
        </dl>
        {tooLow && <p className="minnote warn">حداقل مبلغ سفارش {toman(settings.minOrder)} است. <Link href="/shop">افزودن محصول</Link></p>}
        {err && <div className="adm-err" role="alert">{err}</div>}
        <button className="btn solid" style={{ width: '100%' }} disabled={busy || tooLow}>{busy ? (manual ? 'در حال ثبت سفارش…' : 'در حال انتقال به درگاه…') : manual ? 'ثبت سفارش' : 'پرداخت'}</button>
        {manual && <p className="minnote" style={{ textAlign: 'center' }}>پرداخت بعد از ثبت سفارش و با هماهنگی با ما انجام می‌شود.</p>}
        <Link className="backshop" href="/shop" style={{ textAlign: 'center' }}>← ادامه خرید</Link>
      </aside>
    </form>
  );
}
