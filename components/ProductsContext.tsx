'use client';
import { createContext, useContext } from 'react';
import type { Product } from '@/lib/products';
import type { Settings } from '@/lib/settings';

type Data = { products: Product[]; settings: Settings };
const Ctx = createContext<Data | null>(null);

export const ProductsProvider = ({ products, settings, children }: Data & { children: React.ReactNode }) => (
  <Ctx.Provider value={{ products, settings }}>{children}</Ctx.Provider>
);
const use = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('ProductsProvider missing');
  return v;
};
export const useProducts = () => use().products;
export const useSettings = () => use().settings;
