'use client';
import { useMemo, useState } from 'react';
import { categoriesOf, displayPrice } from '@/lib/products';
import { useProducts } from './ProductsContext';
import ProductCard from './ProductCard';

export default function ShopGrid({ limit, filters = true }: { limit?: number; filters?: boolean }) {
  const products = useProducts();
  const categories = useMemo(() => categoriesOf(products), [products]);
  const [cat, setCat] = useState('همه');
  const [sort, setSort] = useState('def');
  const list = useMemo(() => {
    let l = products.filter((p) => cat === 'همه' || p.category === cat);
    if (sort !== 'def') l = [...l].sort((a, b) => ((displayPrice(a) ?? 1e12) - (displayPrice(b) ?? 1e12)) * (sort === 'lo' ? 1 : -1));
    return limit ? l.slice(0, limit) : l;
  }, [products, cat, sort, limit]);

  return (
    <>
      {filters && (
        <div className="bar">
          <div className="pills">
            {categories.map((c) => (
              <button key={c} className={`pill ${c === cat ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="مرتب‌سازی">
            <option value="def">پیش‌فرض</option><option value="lo">ارزان‌ترین</option><option value="hi">گران‌ترین</option>
          </select>
        </div>
      )}
      <div className="grid">{list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
    </>
  );
}
