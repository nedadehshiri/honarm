'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { useCart } from '@/lib/cart';
import { displayPrice, toman, type Product, productHref } from '@/lib/products';

export default function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const say = useCart((s) => s.say);
  const price = displayPrice(p);
  const needsChoice = p.colorEnabled || !!p.variants;
  const hover = p.images[1];
  const sizes = '(max-width:820px) 50vw, 25vw';
  return (
    <motion.article
      className="card in" layout
      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay: (index % 4) * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="ph">
        <Link href={productHref(p)} aria-label={p.title} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
        <div className="fit">
          <Image className={`m ${hover ? 'has' : ''}`} src={p.images[0]} alt={p.title} fill sizes={sizes} />
          {hover && <Image className="h" src={hover} alt="" fill sizes={sizes} />}
        </div>
        {!p.inStock && <span className="soldout">ناموجود</span>}
        <button
          className="add" style={{ zIndex: 2 }} aria-label={`افزودن ${p.title} به سبد`}
          onClick={() => (!p.inStock ? say('این محصول فعلاً موجود نیست') : price == null ? say('برای این شمع با ما تماس بگیرید') : needsChoice ? (say(p.colorEnabled ? 'ابتدا رنگ را انتخاب کنید' : 'ابتدا گزینه را انتخاب کنید'), router.push(productHref(p))) : add({ id: p.id }))}
        >+</button>
      </div>
      <div className="meta">
        <h3><Link href={productHref(p)} style={{ textDecoration: 'none' }}>{p.title}</Link></h3>
        <div className="pr">{!p.variants && p.salePrice && p.price ? <s>{toman(p.price)}</s> : null}{p.variants ? 'از ' : ''}{toman(price)}</div>
      </div>
    </motion.article>
  );
}
