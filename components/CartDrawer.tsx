'use client';
import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useCart, useHydrated } from '@/lib/cart';
import { toman, unitPrice, fa, productHref } from '@/lib/products';
import { useProducts, useSettings } from './ProductsContext';

export default function CartDrawer() {
  const hydrated = useHydrated();
  const products = useProducts();
  const { minOrder, colors } = useSettings();
  const { lines, open, toast, setQty, setOpen } = useCart();

  // خط‌هایی که محصولشان دیگر در سایت نیست نمایش داده نمی‌شوند
  const rows = (hydrated ? lines : []).flatMap((l) => {
    const p = products.find((x) => x.id === l.id);
    const price = p ? unitPrice(p, l.variant) : null;
    return p && price != null ? [{ l, p, price }] : [];
  });
  const total = rows.reduce((a, r) => a + r.price * r.l.qty, 0);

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
            <motion.aside className="drawer on" aria-label="سبد خرید" initial={{ x: '105%' }} animate={{ x: 0 }} exit={{ x: '105%' }} transition={{ type: 'tween', ease: [0.2, 0.8, 0.2, 1], duration: 0.55 }}>
              <div className="dh"><h3>سبد خرید</h3><button onClick={() => setOpen(false)} aria-label="بستن" style={{ fontSize: '1.6rem' }}>×</button></div>
              <div className="items">
                {rows.length === 0 && <div className="empty">سبد خرید شما خالی است.<br />یک شمع انتخاب کنید ✦</div>}
                {rows.map(({ l, p, price }) => {
                  const hex = colors.find((c) => c.name === l.color)?.hex;
                  return (
                    <motion.div layout key={l.key} className="it">
                      <div className="t" style={{ position: 'relative' }}><Image src={p.images[0]} alt="" fill sizes="64px" /></div>
                      <div>
                        <Link href={productHref(p)} onClick={() => setOpen(false)} style={{ fontWeight: 600, fontSize: '.92rem', textDecoration: 'none' }}>{p.title}</Link>
                        {(l.color || l.variant) && (
                          <div className="itmeta">
                            {l.variant && <span>{l.variant}</span>}
                            {l.color && <span><i style={{ background: hex }} />{l.color}</span>}
                          </div>
                        )}
                        <div className="q"><button onClick={() => setQty(l.key, l.qty - 1)} aria-label="کم">−</button>{fa(l.qty)}<button onClick={() => setQty(l.key, Math.min(99, l.qty + 1))} aria-label="زیاد">+</button></div>
                      </div>
                      <div style={{ fontSize: '.85rem' }}>{toman(price * l.qty)}</div>
                    </motion.div>
                  );
                })}
              </div>
              {rows.length > 0 && (
                <div>
                  <div className="tot"><span>جمع محصولات</span><span>{toman(total)}</span></div>
                  <p className="minnote">هزینه ارسال در مرحله بعد، بر اساس وزن و روش ارسال محاسبه می‌شود.</p>
                  {total < minOrder && <p className="minnote warn">حداقل مبلغ سفارش {toman(minOrder)} است؛ {toman(minOrder - total)} دیگر به آن مانده.</p>}
                  {total >= minOrder
                    ? <Link className="btn solid" href="/checkout" onClick={() => setOpen(false)} style={{ width: '100%', textAlign: 'center' }}>ادامه و ثبت سفارش</Link>
                    : <button className="btn solid" style={{ width: '100%' }} disabled>ادامه و ثبت سفارش</button>}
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
