'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Settings, Tier } from '@/lib/settings';

const TIERS: { k: Tier; l: string }[] = [{ k: 'small', l: 'سبک (تا ۱ کیلو)' }, { k: 'medium', l: 'متوسط (تا ۳ کیلو)' }, { k: 'large', l: 'سنگین (بیش از ۳ کیلو)' }];

export default function AdminSettings({ initial }: { initial: Settings }) {
  const router = useRouter();
  const [s, setS] = useState<Settings>(initial);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const r = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(s) });
    const j = await r.json().catch(() => ({}));
    setMsg(r.ok ? { ok: true, t: 'تنظیمات ذخیره شد و در سایت اعمال شد.' } : { ok: false, t: j.error ?? 'ذخیره ناموفق بود.' });
    setBusy(false); if (r.ok) router.refresh();
  }
  const num = (v: string) => Number(v.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[,٬،\s]/g, '')) || 0;
  const setMethod = (i: number, patch: object) => setS((x) => ({ ...x, shipping: { ...x.shipping, methods: x.shipping.methods.map((m, k) => (k === i ? { ...m, ...patch } : m)) } }));

  return (
    <form className="adm-form" onSubmit={save} style={{ maxWidth: 900 }}>
      <div className="adm-head"><h1>تنظیمات</h1></div>

      <fieldset>
        <legend>پرداخت</legend>
        <label className="adm-inl"><input type="radio" name="pm" checked={s.payment.mode === 'manual'} onChange={() => setS({ ...s, payment: { ...s.payment, mode: 'manual' } })} /> فقط ثبت سفارش (بدون درگاه؛ پرداخت با هماهنگی خودتان)</label>
        <label className="adm-inl"><input type="radio" name="pm" checked={s.payment.mode === 'online'} onChange={() => setS({ ...s, payment: { ...s.payment, mode: 'online' } })} /> پرداخت آنلاین با زرین‌پال (نیازمند ZARINPAL_MERCHANT_ID در سرور)</label>
        <label>متن راهنمای پرداخت که بعد از ثبت سفارش به مشتری نشان داده می‌شود
          <textarea rows={5} value={s.payment.instructions} onChange={(e) => setS({ ...s, payment: { ...s.payment, instructions: e.target.value } })} />
          <small>مثلاً شماره کارت و نام صاحب حساب برای کارت‌به‌کارت. فقط در حالت «فقط ثبت سفارش» نمایش داده می‌شود.</small>
        </label>
      </fieldset>

      <fieldset>
        <legend>حمل‌ونقل</legend>
        <small>وزن محصولات جمع می‌شود، وزن بسته‌بندی متناسب با آن اضافه می‌شود و تعرفه از روی وزن نهایی انتخاب می‌شود (همان روش افزونه‌ی قبلی سایت). همه مبلغ‌ها به تومان و وزن‌ها به گرم است.</small>
        <div className="adm-two">
          {TIERS.map((t) => (
            <label key={t.k}>وزن بسته‌بندی، {t.l}
              <input inputMode="numeric" value={s.shipping.packaging[t.k]} onChange={(e) => setS({ ...s, shipping: { ...s.shipping, packaging: { ...s.shipping.packaging, [t.k]: num(e.target.value) } } })} />
            </label>
          ))}
        </div>
        {s.shipping.methods.map((m, i) => (
          <div key={m.key} className="adm-method">
            <div className="adm-mh">
              <input value={m.title} onChange={(e) => setMethod(i, { title: e.target.value })} aria-label="عنوان روش" />
              <label className="adm-inl"><input type="checkbox" checked={m.enabled} onChange={(e) => setMethod(i, { enabled: e.target.checked })} /> فعال</label>
              <label className="adm-inl"><input type="checkbox" checked={m.tehranOnly} onChange={(e) => setMethod(i, { tehranOnly: e.target.checked })} /> فقط تهران</label>
            </div>
            <div className="adm-two">
              {TIERS.map((t) => (
                <label key={t.k}>هزینه، {t.l}
                  <input inputMode="numeric" value={m.costs[t.k]} onChange={(e) => setMethod(i, { costs: { ...m.costs, [t.k]: num(e.target.value) } })} />
                </label>
              ))}
            </div>
          </div>
        ))}
        <label style={{ maxWidth: 300 }}>حداقل مبلغ سفارش (تومان)
          <input inputMode="numeric" value={s.minOrder} onChange={(e) => setS({ ...s, minOrder: num(e.target.value) })} />
        </label>
      </fieldset>

      <fieldset>
        <legend>رنگ‌های شمع</legend>
        <small>این رنگ‌ها در صفحه محصولاتی که «انتخاب رنگ» برایشان فعال است نمایش داده می‌شوند.</small>
        <div className="adm-colors">
          {s.colors.map((c, i) => (
            <div key={i} className="adm-color">
              <input type="color" value={c.hex} onChange={(e) => setS({ ...s, colors: s.colors.map((x, k) => (k === i ? { ...x, hex: e.target.value } : x)) })} aria-label="کد رنگ" />
              <input value={c.name} onChange={(e) => setS({ ...s, colors: s.colors.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} aria-label="نام رنگ" />
              <button type="button" className="danger" onClick={() => setS({ ...s, colors: s.colors.filter((_, k) => k !== i) })} aria-label="حذف رنگ">×</button>
            </div>
          ))}
        </div>
        <button type="button" className="adm-btn ghost" style={{ justifySelf: 'start' }} onClick={() => setS({ ...s, colors: [...s.colors, { name: '', hex: '#cccccc' }] })}>+ رنگ جدید</button>
      </fieldset>

      {msg && <div className={msg.ok ? 'adm-ok' : 'adm-err'} role="status">{msg.t}</div>}
      <div className="adm-actions"><button className="adm-btn" disabled={busy}>{busy ? 'در حال ذخیره…' : 'ذخیره تنظیمات'}</button></div>
    </form>
  );
}
