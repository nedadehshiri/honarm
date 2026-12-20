import data from '../data/products.json';

export type Product = {
  id: number;
  title: string;
  category: string;
  price: number | null;      // تومان
  salePrice: number | null;  // تومان
  images: string[];
};

export const products = data as Product[];
export const categories = ['همه', 'شیشه‌ای', 'فانتزی', 'گل و روبیک', 'ساده و استوانه‌ای', 'پک هدیه'];

export const getProduct = (id: number) => products.find((p) => p.id === id);
export const finalPrice = (p: Product) => p.salePrice ?? p.price;
export const toman = (n: number | null) =>
  n == null ? 'استعلام قیمت' : `${n.toLocaleString('fa-IR')} تومان`;
export const fa = (n: number) => n.toLocaleString('fa-IR');
