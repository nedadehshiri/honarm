'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from './Header';
import CartDrawer from './CartDrawer';
import { ProductsProvider } from './ProductsContext';
import type { Product } from '@/lib/products';

export default function Shell({ children, products }: { children: React.ReactNode; products: Product[] }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  return (
    <ProductsProvider products={products}>
      <Header />
      <main id="top">{children}</main>
      <CartDrawer />
    </ProductsProvider>
  );
}
