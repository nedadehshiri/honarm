'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { slugify, type Product } from '@/lib/products';

// ارقام فارسی/عربی و جداکننده هزارگان را به عدد معمولی تبدیل می‌کند
const num = (s: string) => {
  const t = s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٬،\s]/g, '');
  return t === '' ? null : Number(t);
};

export default function ProductForm({ product, categories }: { product?: Product; categories: string[] }) {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const [f, setF] = useState({
    title: product?.title ?? '', slug: product?.slug ?? '', category: product?.category ?? categories[0] ?? '',
    price: product?.price?.toString() ?? '', salePrice: product?.salePrice?.toString() ?? '',
    description: product?.description ?? '', inStock: product?.inStock ?? true, published: product?.published ?? true,
    weight: product?.weight?.toString() ?? '', colorEnabled: product?.colorEnabled ?? false,
  });
  const [attrs, setAttrs] = useState<{ name: string; value: string }[]>(product?.attributes ?? []);
  const [vname, setVname] = useState(product?.variants?.name ?? 'سایز');
  const [vopts, setVopts] = useState<{ id?: number; label: string; price: string; weight: string }[]>(
    (product?.variants?.options ?? []).map((o) => ({ id: o.id, label: o.label, price: String(o.price), weight: o.weight?.toString() ?? '' }))
  );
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
    const body = {
      ...f, price: num(f.price), salePrice: num(f.salePrice), weight: num(f.weight), images, attributes: attrs,
      variants: vopts.length ? { name: vname, options: vopts.map((o) => ({ id: o.id, label: o.label, price: num(o.price), weight: num(o.weight) })) } : null,
    };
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

      <label>آدرس صفحه محصول
        <input dir="ltr" value={f.slug} onChange={(e) => set('slug', e.target.value)} placeholder={slugify(f.title) || 'به‌صورت خودکار از نام ساخته می‌شود'} style={{ textAlign: 'right' }} />
        <small dir="ltr" style={{ textAlign: 'right' }}>honarm.ir/product/{f.slug || slugify(f.title) || '…'}{product ? ' — با تغییر این آدرس، لینک قبلی (مثلاً در ترب) از کار می‌افتد' : ''}</small>
      </label>

      <div className="adm-two">
        <label>دسته‌بندی
          <input list="cats" value={f.category} onChange={(e) => set('category', e.target.value)} required />
          <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          <small>یکی از دسته‌های موجود را انتخاب کنید یا نام دسته تازه بنویسید.</small>
        </label>
        {vopts.length === 0 && <label>قیمت (تومان)<input inputMode="numeric" value={f.price} onChange={(e) => set('price', e.target.value)} placeholder="خالی = استعلام قیمت" /></label>}
        {vopts.length === 0 && <label>قیمت با تخفیف (تومان)<input inputMode="numeric" value={f.salePrice} onChange={(e) => set('salePrice', e.target.value)} placeholder="اختیاری" /></label>}
        <label>وزن (گرم)<input inputMode="numeric" value={f.weight} onChange={(e) => set('weight', e.target.value)} placeholder="برای محاسبه هزینه ارسال" /></label>
      </div>

      <fieldset>
        <legend>گزینه‌های محصول (مثل سایز)</legend>
        <small>اگر محصول چند گزینه با قیمت و وزن متفاوت دارد، اینجا اضافه کنید؛ آن‌وقت قیمت اصلی بالا نادیده گرفته می‌شود.</small>
        {vopts.length > 0 && <label style={{ maxWidth: 260 }}>عنوان گزینه‌ها<input value={vname} onChange={(e) => setVname(e.target.value)} /></label>}
        {vopts.map((o, i) => (
          <div key={i} className="adm-opt">
            <input placeholder="نام گزینه، مثل ۱۰ سانتی‌متر" value={o.label} onChange={(e) => setVopts((a) => a.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
            <input placeholder="قیمت (تومان)" inputMode="numeric" value={o.price} onChange={(e) => setVopts((a) => a.map((x, k) => (k === i ? { ...x, price: e.target.value } : x)))} />
            <input placeholder="وزن (گرم)" inputMode="numeric" value={o.weight} onChange={(e) => setVopts((a) => a.map((x, k) => (k === i ? { ...x, weight: e.target.value } : x)))} />
            <button type="button" className="danger" onClick={() => setVopts((a) => a.filter((_, k) => k !== i))} aria-label="حذف گزینه">×</button>
          </div>
        ))}
        <button type="button" className="adm-btn ghost" style={{ justifySelf: 'start' }} onClick={() => setVopts((a) => [...a, { label: '', price: '', weight: '' }])}>+ افزودن گزینه</button>
      </fieldset>

      <fieldset>
        <legend>ویژگی‌ها</legend>
        <small>در صفحه محصول به‌صورت جدول نشان داده می‌شود. اگر یک ویژگی چند مقدار دارد، با « | » جدا کنید (مثل: ساده | عطری).</small>
        {attrs.map((a, i) => (
          <div key={i} className="adm-opt" style={{ gridTemplateColumns: '1fr 2fr auto' }}>
            <input placeholder="نام ویژگی" value={a.name} onChange={(e) => setAttrs((x) => x.map((y, k) => (k === i ? { ...y, name: e.target.value } : y)))} />
            <input placeholder="مقدار" value={a.value} onChange={(e) => setAttrs((x) => x.map((y, k) => (k === i ? { ...y, value: e.target.value } : y)))} />
            <button type="button" className="danger" onClick={() => setAttrs((x) => x.filter((_, k) => k !== i))} aria-label="حذف ویژگی">×</button>
          </div>
        ))}
        <button type="button" className="adm-btn ghost" style={{ justifySelf: 'start' }} onClick={() => setAttrs((x) => [...x, { name: '', value: '' }])}>+ افزودن ویژگی</button>
      </fieldset>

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
        <label><input type="checkbox" checked={f.colorEnabled} onChange={(e) => set('colorEnabled', e.target.checked)} /> مشتری بتواند رنگ شمع را انتخاب کند</label>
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
