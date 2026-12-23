'use client';
import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useCart, useHydrated } from '@/lib/cart';
import { fa, finalPrice, toman } from '@/lib/products';
import { SITE } from '@/lib/site';
import { useProducts } from './ProductsContext';

export default function CartDrawer() {
  const hydrated = useHydrated();
  const products = useProducts();
  const getProduct = (id: number) => products.find((p) => p.id === id);
  const { items, open, toast, add, setOpen, say } = useCart();
  const ids = hydrated ? Object.keys(items).map(Number).filter((id) => getProduct(id)) : [];
  const total = ids.reduce((a, id) => a + (finalPrice(getProduct(id)!) ?? 0) * items[id], 0);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [setOpen]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="ov on" style={{ position: 'fixed' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="drawer on" aria-label="سبد خرید"
              initial={{ x: '105%' }} animate={{ x: 0 }} exit={{ x: '105%' }} transition={{ type: 'tween', ease: [0.2, 0.8, 0.2, 1], duration: 0.55 }}
            >
              <div className="dh"><h3>سبد خرید</h3><button onClick={() => setOpen(false)} aria-label="بستن" style={{ fontSize: '1.6rem' }}>×</button></div>
              <div className="items">
                {ids.length === 0 && <div className="empty">سبد خرید شما خالی است.<br />یک شمع انتخاب کنید ✦</div>}
                {ids.map((id) => {
                  const p = getProduct(id)!;
                  return (
                    <motion.div layout key={id} className="it">
                      <div className="t" style={{ position: 'relative' }}><Image src={p.images[0]} alt="" fill sizes="64px" /></div>
                      <div>
                        <Link href={`/product/${id}`} onClick={() => setOpen(false)} style={{ fontWeight: 600, fontSize: '.92rem', textDecoration: 'none' }}>{p.title}</Link>
                        <div className="q"><button onClick={() => add(id, -1)} aria-label="کم">−</button>{fa(items[id])}<button onClick={() => add(id, 1)} aria-label="زیاد">+</button></div>
                      </div>
                      <div style={{ fontSize: '.85rem' }}>{toman((finalPrice(p) ?? 0) * items[id])}</div>
                    </motion.div>
                  );
                })}
              </div>
              {ids.length > 0 && (
                <div>
                  <div className="tot"><span>جمع کل</span><span>{toman(total)}</span></div>
                  {total < SITE.minOrder && <p className="minnote">حداقل مبلغ سفارش {toman(SITE.minOrder)} است؛ {toman(SITE.minOrder - total)} دیگر به آن مانده.</p>}
                  <button className="btn solid" style={{ width: '100%' }} disabled={total < SITE.minOrder} onClick={() => say('پرداخت هنوز وصل نشده؛ README را ببینید')}>ادامه و ثبت سفارش</button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && <motion.div className="toast on" key={toast} initial={{ y: 80, x: '-50%', opacity: 0 }} animate={{ y: 0, x: '-50%', opacity: 1 }} exit={{ y: 80, x: '-50%', opacity: 0 }}>{toast}</motion.div>}
      </AnimatePresence>
    </>
  );
}
