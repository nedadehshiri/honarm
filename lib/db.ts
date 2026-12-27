import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import { unstable_cache } from 'next/cache';
import { slugify, type Product } from './products';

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
  if (!b?.variants?.options?.length && salePrice != null && (price == null || salePrice >= price)) return 'قیمت با تخفیف باید کمتر از قیمت اصلی باشد.';
  const images = Array.isArray(b?.images) ? b.images.map(String) : [];
  if (images.some((s: string) => !IMG.test(s))) return 'آدرس تصویر نامعتبر است.';
  const description = String(b?.description ?? '').slice(0, 10000);
  const weight = int(b?.weight);
  if (Number.isNaN(weight)) return 'وزن باید عدد (گرم) باشد.';
  const attributes = (Array.isArray(b?.attributes) ? b.attributes : [])
    .map((a: any) => ({ name: String(a?.name ?? '').trim().slice(0, 60), value: String(a?.value ?? '').trim().slice(0, 300) }))
    .filter((a: { name: string; value: string }) => a.name && a.value);
  let variants: Product['variants'] = null;
  if (b?.variants && Array.isArray(b.variants.options) && b.variants.options.length) {
    const vname = String(b.variants.name ?? '').trim().slice(0, 40);
    const options = [];
    for (const o of b.variants.options) {
      const label = String(o?.label ?? '').trim().slice(0, 60), vp = int(o?.price), vw = int(o?.weight);
      if (!label) continue;
      if (vp == null || Number.isNaN(vp) || Number.isNaN(vw)) return `قیمت و وزن گزینه «${label}» باید عدد باشد.`;
      options.push({ label, price: vp, weight: vw });
    }
    if (new Set(options.map((o) => o.label)).size !== options.length) return 'نام گزینه‌ها نباید تکراری باشد.';
    if (options.length) variants = { name: vname || 'گزینه', options };
  }
  const slug = slugify(String(b?.slug ?? '')) || slugify(title);
  return { title, slug, category, price: variants ? null : price, salePrice: variants ? null : salePrice, images, description, inStock: b?.inStock !== false, published: b?.published !== false, weight, colorEnabled: !!b?.colorEnabled, attributes, variants };
}

// ---------- تنظیمات (رنگ‌ها و حمل‌ونقل) ----------
import type { Settings } from './settings';
import type { Order } from './orders';

const SETTINGS_FILE = path.join(DATA, 'settings.json');
const ORDERS_FILE = path.join(DATA, 'orders.json');

const DEFAULT_PAYMENT = { mode: 'manual' as const, instructions: 'سفارش شما ثبت شد. همکاران ما برای پرداخت و ارسال با شما هماهنگ می‌کنند.' };
export const readSettings = async (): Promise<Settings> => {
  const s = JSON.parse(await fs.readFile(SETTINGS_FILE, 'utf-8'));
  return { ...s, payment: s.payment ?? DEFAULT_PAYMENT };
};
export const getSettings = unstable_cache(readSettings, ['settings'], { tags: ['settings'] });

let settingsQ: Promise<unknown> = Promise.resolve();
export function writeSettings(next: Settings) {
  const run = settingsQ.then(async () => {
    await fs.writeFile(SETTINGS_FILE + '.tmp', JSON.stringify(next, null, 1), 'utf-8');
    await fs.rename(SETTINGS_FILE + '.tmp', SETTINGS_FILE);
  });
  settingsQ = run.catch(() => {});
  return run;
}

const num = (v: unknown) => Math.max(0, Math.round(Number(digits(String(v ?? '0'))) || 0));
export function sanitizeSettings(b: any): Settings | string {
  const colors = (Array.isArray(b?.colors) ? b.colors : [])
    .map((c: any) => ({ name: String(c?.name ?? '').trim().slice(0, 40), hex: String(c?.hex ?? '').trim() }))
    .filter((c: { name: string }) => c.name);
  if (colors.some((c: { hex: string }) => !/^#[0-9a-fA-F]{6}$/.test(c.hex))) return 'کد رنگ باید به شکل #RRGGBB باشد.';
  if (new Set(colors.map((c: { name: string }) => c.name)).size !== colors.length) return 'نام رنگ‌ها نباید تکراری باشد.';
  const pk = b?.shipping?.packaging ?? {};
  const methods = (Array.isArray(b?.shipping?.methods) ? b.shipping.methods : []).map((m: any) => ({
    key: String(m.key).replace(/[^\w]/g, ''), title: String(m.title ?? '').trim().slice(0, 60) || 'روش ارسال',
    enabled: !!m.enabled, tehranOnly: !!m.tehranOnly,
    costs: { small: num(m.costs?.small), medium: num(m.costs?.medium), large: num(m.costs?.large) },
  }));
  if (!methods.length) return 'حداقل یک روش ارسال لازم است.';
  const payment = { mode: b?.payment?.mode === 'online' ? ('online' as const) : ('manual' as const), instructions: String(b?.payment?.instructions ?? '').trim().slice(0, 1500) };
  return { payment, minOrder: num(b?.minOrder), colors, shipping: { packaging: { small: num(pk.small), medium: num(pk.medium), large: num(pk.large) }, methods } };
}

// ---------- سفارش‌ها ----------
export async function readOrders(): Promise<Order[]> {
  try { return JSON.parse(await fs.readFile(ORDERS_FILE, 'utf-8')); } catch { return []; }
}
let ordersQ: Promise<unknown> = Promise.resolve();
export function mutateOrders<T>(fn: (list: Order[]) => { list: Order[]; result: T }): Promise<T> {
  const run = ordersQ.then(async () => {
    const { list, result } = fn(await readOrders());
    await fs.writeFile(ORDERS_FILE + '.tmp', JSON.stringify(list, null, 1), 'utf-8');
    await fs.rename(ORDERS_FILE + '.tmp', ORDERS_FILE);
    return result;
  });
  ordersQ = run.catch(() => {});
  return run;
}
export const findOrderByToken = async (token: string) => (await readOrders()).find((o) => o.token === token) ?? null;

/** نامک یکتا: برای محصول جدید در صورت تکراری‌بودن عدد اضافه می‌شود */
export function uniqueSlug(base: string, list: Product[], selfId?: number) {
  const used = new Set(list.filter((p) => p.id !== selfId).map((p) => p.slug));
  const root = base || 'product';
  let s = root, n = 2;
  while (used.has(s)) s = `${root}-${n++}`;
  return s;
}
export const slugTaken = (slug: string, list: Product[], selfId?: number) => list.some((p) => p.id !== selfId && p.slug === slug);
