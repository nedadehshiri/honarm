import 'server-only';
import { randomBytes } from 'crypto';
import { getPublished, getSettings, mutateOrders } from './db';
import { unitPrice, unitWeight } from './products';
import { shippingOptions } from './shipping';
import type { Order } from './orders';

const digits = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/** سفارش را از روی ورودی مشتری می‌سازد؛ قیمت‌ها، وزن و هزینه ارسال همه از سرور محاسبه می‌شوند، نه از مرورگر */
export async function createOrder(input: any, status: Order['status'] = 'pending'): Promise<{ order: Order } | { error: string }> {
  const [products, settings] = await Promise.all([getPublished(), getSettings()]);

  const raw = Array.isArray(input?.lines) ? input.lines.slice(0, 50) : [];
  if (!raw.length) return { error: 'سبد خرید خالی است.' };
  const lines: Order['lines'] = [];
  for (const l of raw) {
    const p = products.find((x) => x.id === Number(l?.id));
    const qty = Math.round(Number(l?.qty));
    if (!p || !(qty >= 1 && qty <= 99)) return { error: 'یکی از محصولات سبد معتبر نیست؛ سبد را بازبینی کنید.' };
    if (!p.inStock) return { error: `«${p.title}» فعلاً موجود نیست.` };
    const variant = p.variants ? String(l?.variant ?? '') : undefined;
    const price = unitPrice(p, variant);
    if (price == null) return { error: `برای «${p.title}» گزینه معتبر انتخاب نشده است.` };
    let color: string | undefined, colorHex: string | undefined;
    if (p.colorEnabled) {
      const c = settings.colors.find((x) => x.name === l?.color);
      if (!c) return { error: `رنگ «${p.title}» انتخاب نشده است.` };
      color = c.name; colorHex = c.hex;
    }
    lines.push({ productId: p.id, title: p.title, image: p.images[0] ?? null, color, colorHex, variant, qty, unitPrice: price, weight: unitWeight(p, variant) });
  }

  const c = input?.customer ?? {};
  const firstName = String(c.firstName ?? '').trim(), lastName = String(c.lastName ?? '').trim();
  const phone = digits(String(c.phone ?? '')).replace(/[\s\-]/g, '');
  const address = String(c.address ?? '').trim();
  if (!firstName || !lastName || firstName.length > 60 || lastName.length > 60) return { error: 'نام و نام خانوادگی را وارد کنید.' };
  if (!/^09\d{9}$/.test(phone)) return { error: 'شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.' };
  if (address.length < 10 || address.length > 600) return { error: 'آدرس را کامل‌تر وارد کنید.' };

  const subtotal = lines.reduce((a, l) => a + l.unitPrice * l.qty, 0);
  if (subtotal < settings.minOrder) return { error: `حداقل مبلغ سفارش ${settings.minOrder.toLocaleString('fa-IR')} تومان است.` };

  const grams = lines.reduce((a, l) => a + l.weight * l.qty, 0);
  const { weight, options } = shippingOptions(grams, address, settings);
  const method = options.find((o) => o.key === input?.shippingKey);
  if (!method) return { error: 'روش ارسال انتخاب‌شده برای این آدرس و وزن در دسترس نیست.' };

  const order = await mutateOrders((list) => {
    const id = Math.max(0, ...list.map((o) => o.id)) + 1;
    const o: Order = {
      id, number: `HN-${1000 + id}`, token: randomBytes(16).toString('hex'), createdAt: new Date().toISOString(), status,
      customer: { firstName, lastName, phone, address }, lines,
      shipping: { key: method.key, title: method.title, cost: method.cost, productsGrams: weight.products, packagingGrams: weight.packaging, totalGrams: weight.total },
      subtotal, total: subtotal + method.cost, payment: {},
    };
    return { list: [...list, o], result: o };
  });
  return { order };
}
