import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import { unstable_cache } from 'next/cache';
import type { Product } from './products';

const DATA = path.join(process.cwd(), 'data');
const FILE = path.join(DATA, 'products.json');
export const UPLOAD_DIR = path.join(DATA, 'uploads');

/** خواندن مستقیم از فایل (برای پنل مدیریت؛ همیشه تازه) */
export async function readProducts(): Promise<Product[]> {
  return JSON.parse(await fs.readFile(FILE, 'utf-8')) as Product[];
}

/** نسخه کش‌شده برای سایت عمومی؛ بعد از هر ذخیره با tag باطل می‌شود */
export const getPublished = unstable_cache(
  async () => (await readProducts()).filter((p) => p.published),
  ['published-products'],
  { tags: ['products'] }
);

let queue: Promise<unknown> = Promise.resolve();
/** تغییرها پشت سر هم اجرا می‌شوند تا دو ذخیره همزمان همدیگر را خراب نکنند */
export function mutate<T>(fn: (list: Product[]) => Promise<{ list: Product[]; result: T }> | { list: Product[]; result: T }): Promise<T> {
  const run = queue.then(async () => {
    const { list, result } = await fn(await readProducts());
    const tmp = FILE + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(list, null, 1), 'utf-8');
    await fs.rename(tmp, FILE);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

export async function removeUploads(images: string[]) {
  for (const src of images) {
    if (!src.startsWith('/uploads/')) continue;
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(src))).catch(() => {});
  }
}

const IMG = /^\/(products|uploads)\/[\w.\-]+\.(webp|jpg|jpeg|png)$/i;
const digits = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٬،\s]/g, '');
const int = (v: unknown) => {
  if (v === null || v === undefined || String(v).trim() === '') return null;
  const n = Number(digits(String(v)));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : NaN;
};

/** اعتبارسنجی ورودی پنل؛ در صورت خطا رشته پیام برمی‌گردد */
export function sanitize(b: any): Omit<Product, 'id'> | string {
  const title = String(b?.title ?? '').trim();
  if (!title || title.length > 200) return 'نام محصول لازم است (حداکثر ۲۰۰ حرف).';
  const category = String(b?.category ?? '').trim();
  if (!category || category.length > 60) return 'دسته‌بندی لازم است.';
  const price = int(b?.price), salePrice = int(b?.salePrice);
  if (Number.isNaN(price) || Number.isNaN(salePrice)) return 'قیمت باید عدد باشد.';
  if (salePrice != null && (price == null || salePrice >= price)) return 'قیمت با تخفیف باید کمتر از قیمت اصلی باشد.';
  const images = Array.isArray(b?.images) ? b.images.map(String) : [];
  if (images.some((s: string) => !IMG.test(s))) return 'آدرس تصویر نامعتبر است.';
  const description = String(b?.description ?? '').slice(0, 10000);
  return { title, category, price, salePrice, images, description, inStock: b?.inStock !== false, published: b?.published !== false };
}
