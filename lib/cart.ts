'use client';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartLine = { key: string; id: number; qty: number; color?: string; variant?: string };
export const lineKey = (id: number, color?: string, variant?: string) => `${id}|${variant ?? ''}|${color ?? ''}`;

type CartState = {
  lines: CartLine[];
  open: boolean;
  toast: string | null;
  add: (line: { id: number; qty?: number; color?: string; variant?: string }) => void;
  setQty: (key: string, qty: number) => void;
  setOpen: (open: boolean) => void;
  say: (msg: string) => void;
  clear: () => void;
};

let timer: ReturnType<typeof setTimeout>;

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      open: false,
      toast: null,
      add: ({ id, qty = 1, color, variant }) => {
        const key = lineKey(id, color, variant);
        const lines = [...get().lines];
        const i = lines.findIndex((l) => l.key === key);
        if (i >= 0) lines[i] = { ...lines[i], qty: lines[i].qty + qty };
        else lines.push({ key, id, qty, color, variant });
        set({ lines });
        get().say('به سبد خرید اضافه شد');
      },
      setQty: (key, qty) => set({ lines: get().lines.map((l) => (l.key === key ? { ...l, qty } : l)).filter((l) => l.qty > 0) }),
      setOpen: (open) => set({ open }),
      say: (toast) => {
        set({ toast });
        clearTimeout(timer);
        timer = setTimeout(() => set({ toast: null }), 1800);
      },
      clear: () => set({ lines: [] }),
    }),
    { name: 'honarm-cart-v2', partialize: (s) => ({ lines: s.lines }) }
  )
);

export const useHydrated = () => {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
};
