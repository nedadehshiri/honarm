export type Product = {
  id: number;
  title: string;
  category: string;
  price: number | null;      // تومان
  salePrice: number | null;  // تومان
  images: string[];
  description: string;
  inStock: boolean;
  published: boolean;
};

export const DEFAULT_CATEGORIES = ['شیشه‌ای', 'فانتزی', 'گل و روبیک', 'ساده و استوانه‌ای', 'پک هدیه'];

export const finalPrice = (p: Product) => p.salePrice ?? p.price;
export const toman = (n: number | null) =>
  n == null ? 'استعلام قیمت' : `${n.toLocaleString('fa-IR')} تومان`;
export const fa = (n: number) => n.toLocaleString('fa-IR');

/** دسته‌هایی که واقعاً محصول دارند، به ترتیب پیش‌فرض و سپس بقیه */
export function categoriesOf(list: Product[]) {
  const used = new Set(list.map((p) => p.category));
  const ordered = [...DEFAULT_CATEGORIES.filter((c) => used.has(c)), ...[...used].filter((c) => !DEFAULT_CATEGORIES.includes(c))];
  return ['همه', ...ordered];
}
