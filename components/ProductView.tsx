'use client';
import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { useCart } from '@/lib/cart';
import { fa, finalPrice, toman, type Product } from '@/lib/products';
import { SITE } from '@/lib/site';
import Rich from './Rich';

export default function ProductView({ p }: { p: Product }) {
  const [i, setI] = useState(0);
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const say = useCart((s) => s.say);
  const setOpen = useCart((s) => s.setOpen);
  const price = finalPrice(p);

  return (
    <div className="pd">
      <div>
        <div className="ph">
          <AnimatePresence mode="wait">
            <motion.div key={i} className="fit" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.35 }}>
              <Image src={p.images[i]} alt={p.title} fill priority sizes="(max-width:820px) 90vw, 45vw" style={{ mixBlendMode: 'multiply' }} />
            </motion.div>
          </AnimatePresence>
        </div>
        {p.images.length > 1 && (
          <div className="thumbs">
            {p.images.map((src, k) => (
              <button key={src} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`تصویر ${fa(k + 1)}`}>
                <Image src={src} alt="" fill sizes="64px" style={{ objectFit: 'cover' }} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="pdi">
        <span className="tag" style={{ color: 'var(--mute)' }}>{p.category}</span>
        <h1>{p.title}</h1>
        <div className="price">{p.salePrice && p.price ? <s>{toman(p.price)}</s> : null}{toman(price)}</div>
        {!p.inStock ? (
          <span className="btn solid" style={{ alignSelf: 'flex-start', opacity: 0.55, cursor: 'default' }}>ناموجود</span>
        ) : price == null ? (
          <a className="btn solid" href={`tel:${SITE.phone}`} style={{ alignSelf: 'flex-start' }}>برای قیمت تماس بگیرید</a>
        ) : (
          <div className="buy">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="کم">−</button>{fa(qty)}<button onClick={() => setQty(qty + 1)} aria-label="زیاد">+</button>
            </div>
            <button className="btn solid" onClick={() => { add(p.id, qty); setOpen(true); }}>افزودن به سبد</button>
          </div>
        )}
        <div className="notes"><span>ساخته‌شده با دست؛ رنگ و جزئیات هر قطعه ممکن است اندکی متفاوت باشد.</span><span>ثبت سفارش و پیگیری: واتساپ {SITE.phoneDisplay}</span></div>
        {p.description && <div className="desc"><Rich text={p.description} /></div>}
      </div>
    </div>
  );
}
