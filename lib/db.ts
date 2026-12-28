import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import { unstable_cache } from 'next/cache';
import { slugify, type Product } from './products';
import type { Settings } from './settings';
import type { Order } from './orders';
import { kv, kvEnabled } from './kv';
import seedProducts from '@/data/products.json';
import seedSettings from '@/data/settings.json';

// دو حالت ذخیره‌سازی:
//  • Redis (Upstash): وقتی متغیرهای KV_REST_API_URL/TOKEN تنظیم باشند، مثلاً روی Vercel
//  • فایل (پوشه data): برای سرور معمولی (VPS) بدون تنظیم اضافه
// در حالت Redis، فایل‌های data/products.json و settings.json فقط «داده اولیه» هستند.
const DATA = path.join(process.cwd(), 'data');
const FILE = path.join(DATA, 'products.json');
const UPLOAD_DIR = path.join(DATA, 'uploads');
const K = { products: 'honarm:products', settings: 'honarm:settings', orders: 'honarm:orders', tokens: 'honarm:order-tokens', seq: 'honarm:order-seq', img: 'honarm:img:' };

/** خواندن مستقیم (برای پنل مدیریت؛ همیشه تازه) */
export async function readProducts(): Promise<Product[]> {
  if (kvEnabled) {
    const v = await kv('GET', K.products);
    return v ? (JSON.parse(v) as Product[]) : (seedProducts as unknown as Product[]);
  }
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
    if (kvEnabled) await kv('SET', K.products, JSON.stringify(list));
    else {
      await fs.writeFile(FILE + '.tmp', JSON.stringify(list, null, 1), 'utf-8');
      await fs.rename(FILE + '.tmp', FILE);
    }
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

// ---------- تصاویر آپلودشده از پنل ----------
export async function saveImage(name: string, buf: Buffer) {
  if (kvEnabled) return void (await kv('SET', K.img + name, buf.toString('base64')));
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
}
export async function readImage(name: string): Promise<Buffer | null> {
  try {
    if (kvEnabled) {
      const v = await kv('GET', K.img + name);
      return v ? Buffer.from(v, 'base64') : null;
    }
    return await fs.readFile(path.join(UPLOAD_DIR, name));
  } catch {
    return null;
  }
}
export async function removeUploads(images: string[]) {
  for (const src of images) {
    if (!src.startsWith('/uploads/')) continue;
    const name = path.basename(src);
    if (kvEnabled) await kv('DEL', K.img + name).catch(() => {});
    else await fs.unlink(path.join(UPLOAD_DIR, name)).catch(() => {});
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
      const oid = Number(o?.id);
      options.push({ ...(Number.isInteger(oid) && oid > 0 ? { id: oid } : {}), label, price: vp, weight: vw });
    }
    if (new Set(options.map((o) => o.label)).size !== options.length) return 'نام گزینه‌ها نباید تکراری باشد.';
    if (options.length) variants = { name: vname || 'گزینه', options };
  }
  const slug = slugify(String(b?.slug ?? '')) || slugify(title);
  return { title, slug, category, price: variants ? null : price, salePrice: variants ? null : salePrice, images, description, inStock: b?.inStock !== false, published: b?.published !== false, weight, colorEnabled: !!b?.colorEnabled, attributes, variants };
}

// ---------- تنظیمات (رنگ‌ها و حمل‌ونقل) ----------
const SETTINGS_FILE = path.join(DATA, 'settings.json');
const ORDERS_FILE = path.join(DATA, 'orders.json');

const DEFAULT_PAYMENT = { mode: 'manual' as const, instructions: 'سفارش شما ثبت شد. همکاران ما برای پرداخت و ارسال با شما هماهنگ می‌کنند.' };
export const readSettings = async (): Promise<Settings> => {
  let s: any;
  if (kvEnabled) {
    const v = await kv('GET', K.settings);
    s = v ? JSON.parse(v) : seedSettings;
  } else s = JSON.parse(await fs.readFile(SETTINGS_FILE, 'utf-8'));
  return { ...s, payment: s.payment ?? DEFAULT_PAYMENT };
};
export const getSettings = unstable_cache(readSettings, ['settings'], { tags: ['settings'] });

let settingsQ: Promise<unknown> = Promise.resolve();
export function writeSettings(next: Settings) {
  const run = settingsQ.then(async () => {
    if (kvEnabled) return void (await kv('SET', K.settings, JSON.stringify(next)));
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
  if (kvEnabled) {
    const vals: string[] = (await kv('HVALS', K.orders)) ?? [];
    return vals.map((v) => JSON.parse(v) as Order).sort((x, y) => x.id - y.id);
  }
  try { return JSON.parse(await fs.readFile(ORDERS_FILE, 'utf-8')); } catch { return []; }
}

let ordersQ: Promise<unknown> = Promise.resolve();
function fileMutate<T>(fn: (list: Order[]) => { list: Order[]; result: T }): Promise<T> {
  const run = ordersQ.then(async () => {
    const { list, result } = fn(await readOrders());
    await fs.writeFile(ORDERS_FILE + '.tmp', JSON.stringify(list, null, 1), 'utf-8');
    await fs.rename(ORDERS_FILE + '.tmp', ORDERS_FILE);
    return result;
  });
  ordersQ = run.catch(() => {});
  return run;
}

/** سفارش جدید را با شماره بعدی می‌سازد و ذخیره می‌کند */
export async function insertOrder(build: (id: number) => Order): Promise<Order> {
  if (kvEnabled) {
    const id = Number(await kv('INCR', K.seq));
    const o = build(id);
    await kv('HSET', K.orders, String(id), JSON.stringify(o));
    await kv('HSET', K.tokens, o.token, String(id));
    return o;
  }
  return fileMutate((list) => {
    const o = build(Math.max(0, ...list.map((x) => x.id)) + 1);
    return { list: [...list, o], result: o };
  });
}

/** یک سفارش را تغییر می‌دهد؛ اگر پیدا نشود null برمی‌گرداند */
export async function updateOrder(id: number, fn: (o: Order) => Order): Promise<Order | null> {
  if (kvEnabled) {
    const v = await kv('HGET', K.orders, String(id));
    if (!v) return null;
    const next = fn(JSON.parse(v) as Order);
    await kv('HSET', K.orders, String(id), JSON.stringify(next));
    return next;
  }
  return fileMutate((list) => {
    const hit = list.find((o) => o.id === id);
    if (!hit) return { list, result: null };
    const next = fn(hit);
    return { list: list.map((o) => (o.id === id ? next : o)), result: next };
  });
}

export async function findOrderByToken(token: string): Promise<Order | null> {
  if (kvEnabled) {
    const id = await kv('HGET', K.tokens, token);
    if (!id) return null;
    const v = await kv('HGET', K.orders, String(id));
    return v ? (JSON.parse(v) as Order) : null;
  }
  return (await readOrders()).find((o) => o.token === token) ?? null;
}

/** نامک یکتا: برای محصول جدید در صورت تکراری‌بودن عدد اضافه می‌شود */
export function uniqueSlug(base: string, list: Product[], selfId?: number) {
  const used = new Set(list.filter((p) => p.id !== selfId).map((p) => p.slug));
  const root = base || 'product';
  let s = root, n = 2;
  while (used.has(s)) s = `${root}-${n++}`;
  return s;
}
export const slugTaken = (slug: string, list: Product[], selfId?: number) => list.some((p) => p.id !== selfId && p.slug === slug);
