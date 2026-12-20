'use client';
import Link from 'next/link';
import { motion } from 'motion/react';
import { useCart, useHydrated } from '../lib/cart';
import { fa } from '../lib/products';

export default function Header() {
  const hydrated = useHydrated();
  const count = useCart((s) => Object.values(s.items).reduce((a, b) => a + b, 0));
  const setOpen = useCart((s) => s.setOpen);
  const n = hydrated ? count : 0;
  return (
    <header>
      <Link className="logo" href="/">HONARM</Link>
      <nav>
        <Link href="/shop">فروشگاه</Link>
        <Link href="/#story">داستان ما</Link>
        <Link href="/#contact">تماس</Link>
      </nav>
      <button className="cartbtn" onClick={() => setOpen(true)} aria-label="باز کردن سبد خرید">
        <span>سبد خرید</span>
        <motion.b key={n} initial={{ scale: 1.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
          {fa(n)}
        </motion.b>
      </button>
    </header>
  );
}
