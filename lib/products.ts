export type Attribute = { name: string; value: string };           // value: گزینه‌ها با « | » جدا می‌شوند
export type VariantOption = { id?: number; label: string; price: number; weight: number | null };
export type Variants = { name: string; options: VariantOption[] };

export type Product = {
  id: number;
  slug: string;              // آدرس صفحه: /product/<slug> (همان آدرس‌های سایت قبلی)
  title: string;
  category: string;
  price: number | null;      // تومان
  salePrice: number | null;  // تومان
  images: string[];
  description: string;
  inStock: boolean;
  published: boolean;
  weight: number | null;     // گرم
  colorEnabled: boolean;     // مشتری باید رنگ انتخاب کند
  attributes: Attribute[];
  variants: Variants | null; // مثلاً سایز با قیمت و وزن جدا
};

export const DEFAULT_CATEGORIES = ['شیشه‌ای', 'فانتزی', 'گل و روبیک', 'ساده و استوانه‌ای', 'پک هدیه'];

/** قیمت واحد؛ برای محصول دارای گزینه، قیمت همان گزینه است */
export function unitPrice(p: Product, variant?: string | null): number | null {
  if (p.variants) {
    const o = p.variants.options.find((x) => x.label === variant);
    return o ? o.price : null;
  }
  return p.salePrice ?? p.price;
}
export function unitWeight(p: Product, variant?: string | null): number {
  if (p.variants) return p.variants.options.find((x) => x.label === variant)?.weight ?? p.weight ?? 0;
  return p.weight ?? 0;
}
/** قیمت نمایشی روی کارت: برای محصول دارای گزینه، ارزان‌ترین گزینه */
export function displayPrice(p: Product): number | null {
  if (p.variants?.options.length) return Math.min(...p.variants.options.map((o) => o.price));
  return p.salePrice ?? p.price;
}
export const finalPrice = displayPrice;

export const toman = (n: number | null) => (n == null ? 'استعلام قیمت' : `${n.toLocaleString('fa-IR')} تومان`);
export const fa = (n: number) => n.toLocaleString('fa-IR');

export function categoriesOf(list: Product[]) {
  const used = new Set(list.map((p) => p.category));
  const ordered = [...DEFAULT_CATEGORIES.filter((c) => used.has(c)), ...[...used].filter((c) => !DEFAULT_CATEGORIES.includes(c))];
  return ['همه', ...ordered];
}

/** آدرس صفحه محصول؛ همان ساختار سایت وردپرسی قبلی: /product/نام-محصول */
export const productHref = (p: Pick<Product, 'slug'>) => `/product/${encodeURIComponent(p.slug)}`;
/** آدرس عمومی صفحه محصول با اسلش آخر، دقیقاً مثل سایت وردپرسی قبلی (همین آدرس در ترب ثبت شده) */
export const productPublicPath = (p: Pick<Product, 'slug'>) => `${productHref(p)}/`;
export const safeDecode = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };

/** از متن، نامک می‌سازد: حرف فارسی/لاتین و عدد نگه داشته می‌شود و فاصله‌ها به - تبدیل می‌شوند */
export function slugify(input: string) {
  return input
    .normalize('NFC').trim().toLowerCase()
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[\s_\u200c]+/g, '-')
    .replace(/[^\p{L}\p{N}-]+/gu, '')
    .replace(/-+/g, '-').replace(/^-|-$/g, '')
    .slice(0, 120);
}
