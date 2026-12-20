'use client';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type CartState = {
  items: Record<number, number>;
  open: boolean;
  toast: string | null;
  add: (id: number, n?: number) => void;
  setOpen: (open: boolean) => void;
  say: (msg: string) => void;
  clear: () => void;
};

let timer: ReturnType<typeof setTimeout>;

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},
      open: false,
      toast: null,
      add: (id, n = 1) => {
        const items = { ...get().items };
        items[id] = (items[id] ?? 0) + n;
        if (items[id] <= 0) delete items[id];
        set({ items });
        get().say(n > 0 ? 'به سبد خرید اضافه شد' : 'از سبد حذف شد');
      },
      setOpen: (open) => set({ open }),
      say: (toast) => {
        set({ toast });
        clearTimeout(timer);
        timer = setTimeout(() => set({ toast: null }), 1800);
      },
      clear: () => set({ items: {} }),
    }),
    { name: 'honarm-cart', partialize: (s) => ({ items: s.items }) }
  )
);

export const useHydrated = () => {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
};
