'use client';
import { createContext, useContext } from 'react';
import type { Product } from '@/lib/products';

const Ctx = createContext<Product[]>([]);
export const ProductsProvider = ({ products, children }: { products: Product[]; children: React.ReactNode }) => (
  <Ctx.Provider value={products}>{children}</Ctx.Provider>
);
export const useProducts = () => useContext(Ctx);
