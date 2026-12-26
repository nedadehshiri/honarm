'use client';
import { useEffect } from 'react';
import { useCart } from '@/lib/cart';

/** بعد از پرداخت موفق، سبد خرید خالی می‌شود */
export default function ClearCart() {
  const clear = useCart((s) => s.clear);
  useEffect(() => { clear(); }, [clear]);
  return null;
}
