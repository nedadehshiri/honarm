'use client';
import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { categoriesOf, fa, displayPrice, toman, type Product, productHref } from '@/lib/products';

export default function AdminList({ products }: { products: Product[] }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('همه');
  const [busy, setBusy] = useState<number | null>(null);
  const cats = useMemo(() => categoriesOf(products), [products]);
  const list = products.filter((p) => (cat === 'همه' || p.category === cat) && p.title.includes(q.trim()));

  async function save(p: Product, patch: Partial<Product>) {
    setBusy(p.id);
    await fetch(`/api/admin/products/${p.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...p, ...patch }) });
    setBusy(null); router.refresh();
  }
  async function remove(p: Product) {
    if (!confirm(`«${p.title}» برای همیشه حذف شود؟`)) return;
    setBusy(p.id);
    await fetch(`/api/admin/products/${p.id}`, { method: 'DELETE' });
    setBusy(null); router.refresh();
  }

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>محصولات</h1>
          <p>{fa(products.length)} محصول · {fa(products.filter((p) => !p.published).length)} پنهان · {fa(products.filter((p) => !p.inStock).length)} ناموجود</p>
        </div>
        <Link className="adm-btn" href="/admin/products/new">+ محصول جدید</Link>
      </div>
      <div className="adm-tools">
        <input placeholder="جستجوی نام محصول…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="جستجو" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="دسته‌بندی">{cats.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <div className="adm-rows">
        {list.length === 0 && <div className="adm-empty">محصولی پیدا نشد.</div>}
        {list.map((p) => (
          <div className="adm-row" key={p.id} style={{ opacity: busy === p.id ? 0.5 : 1 }}>
            <div className="adm-thumb">{p.images[0] && <Image src={p.images[0]} alt="" fill sizes="56px" style={{ objectFit: 'contain' }} />}</div>
            <div className="adm-info">
              <Link href={`/admin/products/${p.id}`}><b>{p.title}</b></Link>
              <span>{p.category} · {!p.variants && p.salePrice ? <s>{toman(p.price)}</s> : null} {p.variants ? 'از ' : ''}{toman(displayPrice(p))}</span>
            </div>
            <div className="adm-badges">
              <button className={p.published ? 'ok' : 'off'} onClick={() => save(p, { published: !p.published })} title="نمایش یا پنهان‌کردن در سایت">{p.published ? 'منتشر‌شده' : 'پنهان'}</button>
              <button className={p.inStock ? 'ok' : 'off'} onClick={() => save(p, { inStock: !p.inStock })} title="موجود یا ناموجود">{p.inStock ? 'موجود' : 'ناموجود'}</button>
            </div>
            <div className="adm-acts">
              <Link href={`/admin/products/${p.id}`}>ویرایش</Link>
              {p.published && <a href={productHref(p)} target="_blank" rel="noopener">مشاهده</a>}
              <button onClick={() => remove(p)} className="danger">حذف</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
