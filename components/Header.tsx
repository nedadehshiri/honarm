'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useCart, useHydrated } from '@/lib/cart';
import { fa } from '@/lib/products';

const links = [
  { href: '/shop', label: 'فروشگاه' },
  { href: '/about', label: 'درباره ما' },
  { href: '/contact', label: 'تماس با ما' },
];

export default function Header() {
  const hydrated = useHydrated();
  const count = useCart((s) => s.lines.reduce((a, l) => a + l.qty, 0));
  const setOpen = useCart((s) => s.setOpen);
  const [menu, setMenu] = useState(false);
  const n = hydrated ? count : 0;
  return (
    <header>
      <button className="burger" aria-label="منو" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
        <span /><span /><span />
      </button>
      <Link className="logo" href="/" onClick={() => setMenu(false)}>HONARM</Link>
      <nav>{links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}</nav>
      <button className="cartbtn" onClick={() => setOpen(true)} aria-label="باز کردن سبد خرید">
        <span>سبد خرید</span>
        <motion.b key={n} initial={{ scale: 1.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>{fa(n)}</motion.b>
      </button>
      <AnimatePresence>
        {menu && (
          <motion.div className="mnav" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
            <Link href="/" onClick={() => setMenu(false)}>خانه</Link>
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setMenu(false)}>{l.label}</Link>)}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
