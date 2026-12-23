'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Product } from '@/lib/products';

// ارقام فارسی/عربی و جداکننده هزارگان را به عدد معمولی تبدیل می‌کند
const num = (s: string) => {
  const t = s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٬،\s]/g, '');
  return t === '' ? null : Number(t);
};

export default function ProductForm({ product, categories }: { product?: Product; categories: string[] }) {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const [f, setF] = useState({
    title: product?.title ?? '', category: product?.category ?? categories[0] ?? '',
    price: product?.price?.toString() ?? '', salePrice: product?.salePrice?.toString() ?? '',
    description: product?.description ?? '', inStock: product?.inStock ?? true, published: product?.published ?? true,
  });
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [up, setUp] = useState(false);
  const set = (k: string, v: string | boolean) => setF((s) => ({ ...s, [k]: v }));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUp(true); setErr('');
    const body = new FormData();
    [...files].forEach((x) => body.append('files', x));
    const r = await fetch('/api/admin/upload', { method: 'POST', body });
    const j = await r.json().catch(() => ({}));
    if (r.ok) setImages((a) => [...a, ...j.urls]); else setErr(j.error ?? 'آپلود ناموفق بود.');
    setUp(false);
    if (file.current) file.current.value = '';
  }
  const move = (i: number, d: number) => setImages((a) => { const b = [...a]; const j = i + d; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr('');
    const body = { ...f, price: num(f.price), salePrice: num(f.salePrice), images };
    const r = await fetch(product ? `/api/admin/products/${product.id}` : '/api/admin/products', { method: product ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) { router.push('/admin'); router.refresh(); return; }
    setErr((await r.json().catch(() => ({}))).error ?? 'ذخیره ناموفق بود.'); setBusy(false);
  }
  async function remove() {
    if (!product || !confirm(`«${product.title}» برای همیشه حذف شود؟`)) return;
    setBusy(true);
    await fetch(`/api/admin/products/${product.id}`, { method: 'DELETE' });
    router.push('/admin'); router.refresh();
  }

  return (
    <form className="adm-form" onSubmit={submit}>
      <div className="adm-head">
        <h1>{product ? 'ویرایش محصول' : 'محصول جدید'}</h1>
        <Link href="/admin">← بازگشت به فهرست</Link>
      </div>

      <label>نام محصول<input value={f.title} onChange={(e) => set('title', e.target.value)} required maxLength={200} /></label>

      <div className="adm-two">
        <label>دسته‌بندی
          <input list="cats" value={f.category} onChange={(e) => set('category', e.target.value)} required />
          <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          <small>یکی از دسته‌های موجود را انتخاب کنید یا نام دسته تازه بنویسید.</small>
        </label>
        <label>قیمت (تومان)<input inputMode="numeric" value={f.price} onChange={(e) => set('price', e.target.value)} placeholder="خالی = استعلام قیمت" /></label>
        <label>قیمت با تخفیف (تومان)<input inputMode="numeric" value={f.salePrice} onChange={(e) => set('salePrice', e.target.value)} placeholder="اختیاری" /></label>
      </div>

      <fieldset>
        <legend>تصاویر</legend>
        <small>تصویر اول، تصویر اصلی محصول است و تصویر دوم هنگام رفتن ماوس روی کارت نشان داده می‌شود. زمینه سفید یا روشن بهتر دیده می‌شود.</small>
        <div className="adm-imgs">
          {images.map((src, i) => (
            <div key={src} className="adm-img">
              <div className="adm-imgbox"><Image src={src} alt="" fill sizes="120px" style={{ objectFit: 'contain' }} /></div>
              {i === 0 && <em>اصلی</em>}
              <div>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="جلوتر">→</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="عقب‌تر">←</button>
                <button type="button" className="danger" onClick={() => setImages((a) => a.filter((x) => x !== src))} aria-label="حذف تصویر">×</button>
              </div>
            </div>
          ))}
          <button type="button" className="adm-add" onClick={() => file.current?.click()} disabled={up}>{up ? 'در حال آپلود…' : '+ افزودن تصویر'}</button>
        </div>
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
      </fieldset>

      <label>توضیحات
        <textarea rows={12} value={f.description} onChange={(e) => set('description', e.target.value)} />
        <small>بین پاراگراف‌ها یک خط خالی بگذارید. برای لیست هر خط را با «- » شروع کنید و برای پررنگ‌کردن، متن را بین دو ** بنویسید.</small>
      </label>

      <div className="adm-checks">
        <label><input type="checkbox" checked={f.inStock} onChange={(e) => set('inStock', e.target.checked)} /> موجود است</label>
        <label><input type="checkbox" checked={f.published} onChange={(e) => set('published', e.target.checked)} /> در سایت نمایش داده شود</label>
      </div>

      {err && <div className="adm-err" role="alert">{err}</div>}
      <div className="adm-actions">
        <button className="adm-btn" disabled={busy || up}>{busy ? 'در حال ذخیره…' : 'ذخیره'}</button>
        {product && <button type="button" className="adm-btn ghost danger" onClick={remove} disabled={busy}>حذف محصول</button>}
      </div>
    </form>
  );
}
