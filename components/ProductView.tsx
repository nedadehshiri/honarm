'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useCart } from '@/lib/cart';
import { fa, toman, unitPrice, unitWeight, type Product } from '@/lib/products';
import { formatWeight } from '@/lib/shipping';
import { SITE } from '@/lib/site';
import ColorPicker from './ColorPicker';
import Rich from './Rich';

export default function ProductView({ p }: { p: Product }) {
  const [i, setI] = useState(0);
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState<string | null>(null);
  const [variant, setVariant] = useState<string | null>(p.variants?.options[0]?.label ?? null);
  const [colorErr, setColorErr] = useState(false);
  // لینک گزینه‌ها (مثل ?variant=15 سانتی‌متر) گزینه را از قبل انتخاب می‌کند؛ ترب از این لینک‌ها استفاده می‌کند
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('variant');
    if (v && p.variants?.options.some((o) => o.label === v)) setVariant(v);
  }, [p]);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const price = unitPrice(p, variant);
  const grams = unitWeight(p, variant);

  const submit = () => {
    if (p.colorEnabled && !color) { setColorErr(true); return; }
    add({ id: p.id, qty, color: p.colorEnabled ? color! : undefined, variant: p.variants ? variant! : undefined });
    setOpen(true);
  };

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
        <div className="price">{!p.variants && p.salePrice && p.price ? <s>{toman(p.price)}</s> : null}{toman(price)}</div>

        {p.variants && (
          <div className="opts" role="radiogroup" aria-label={p.variants.name}>
            <div className="colors-h">{p.variants.name}:</div>
            <div className="opts-g">
              {p.variants.options.map((o) => (
                <button key={o.label} type="button" role="radio" aria-checked={variant === o.label} className={variant === o.label ? 'on' : ''} onClick={() => setVariant(o.label)}>
                  {o.label}<small>{toman(o.price)}</small>
                </button>
              ))}
            </div>
          </div>
        )}

        {p.colorEnabled && p.inStock && <ColorPicker value={color} onChange={(c) => { setColor(c); setColorErr(false); }} error={colorErr} />}

        {!p.inStock ? (
          <span className="btn solid" style={{ alignSelf: 'flex-start', opacity: 0.55, cursor: 'default' }}>ناموجود</span>
        ) : price == null ? (
          <a className="btn solid" href={`tel:${SITE.phone}`} style={{ alignSelf: 'flex-start' }}>برای قیمت تماس بگیرید</a>
        ) : (
          <div className="buy">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="کم">−</button>{fa(qty)}<button onClick={() => setQty(Math.min(99, qty + 1))} aria-label="زیاد">+</button>
            </div>
            <button className="btn solid" onClick={submit}>افزودن به سبد</button>
          </div>
        )}

        <Link className="backshop" href="/shop">← بازگشت به فروشگاه و دیدن شمع‌های دیگر</Link>

        {(p.attributes.length > 0 || grams > 0) && (
          <dl className="specs">
            {p.attributes.map((a) => (
              <div key={a.name}><dt>{a.name}</dt><dd>{a.value.split('|').map((v) => v.trim()).join(' · ')}</dd></div>
            ))}
            {grams > 0 && <div><dt>وزن تقریبی</dt><dd>{formatWeight(grams)}</dd></div>}
          </dl>
        )}
        <div className="notes"><span>ساخته‌شده با دست؛ رنگ و جزئیات هر قطعه ممکن است اندکی متفاوت باشد.</span><span>ثبت سفارش و پیگیری: واتساپ {SITE.phoneDisplay}</span></div>
        {p.description && <div className="desc"><Rich text={p.description} /></div>}
      </div>
    </div>
  );
}
