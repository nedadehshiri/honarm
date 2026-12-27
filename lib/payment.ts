import 'server-only';
import type { Order } from './orders';

/** zarinpal: درگاه واقعی  |  mock: درگاه آزمایشی داخلی برای تست (هرگز در سایت واقعی فعالش نکنید) */
export function paymentMode(): 'zarinpal' | 'mock' | null {
  const forced = process.env.PAYMENT_MODE;
  // درگاه آزمایشی هرگز روی سایت واقعی Vercel فعال نمی‌شود (هرکس می‌توانست سفارش را «پرداخت‌شده» کند)
  if (forced === 'mock' && process.env.VERCEL_ENV !== 'production') return 'mock';
  if (process.env.ZARINPAL_MERCHANT_ID) return 'zarinpal';
  return process.env.NODE_ENV !== 'production' && process.env.VERCEL_ENV !== 'production' ? 'mock' : null;
}

const host = () => (process.env.ZARINPAL_SANDBOX === 'true' ? 'https://sandbox.zarinpal.com' : 'https://payment.zarinpal.com');

export async function requestPayment(order: Order, origin: string): Promise<{ url: string; authority: string } | { error: string }> {
  const mode = paymentMode();
  if (!mode) return { error: 'درگاه پرداخت هنوز تنظیم نشده است. با ما تماس بگیرید.' };
  if (mode === 'mock') {
    const authority = 'MOCK' + order.token.slice(0, 12);
    return { url: `${origin}/pay/mock?order=${order.token}`, authority };
  }
  try {
    const r = await fetch(`${host()}/pg/v4/payment/request.json`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        merchant_id: process.env.ZARINPAL_MERCHANT_ID, amount: order.total * 10, // ریال
        callback_url: `${origin}/api/payment/callback?order=${order.token}`,
        description: `سفارش ${order.number} - هنرم`, metadata: { mobile: order.customer.phone },
      }),
    });
    const j = await r.json();
    if (j?.data?.code === 100 && j.data.authority) return { url: `${host()}/pg/StartPay/${j.data.authority}`, authority: j.data.authority };
    return { error: 'اتصال به درگاه پرداخت ناموفق بود. دوباره تلاش کنید.' };
  } catch {
    return { error: 'ارتباط با درگاه پرداخت برقرار نشد. دوباره تلاش کنید.' };
  }
}

export async function verifyPayment(order: Order, authority: string): Promise<{ ok: true; refId: string | number } | { ok: false }> {
  const mode = paymentMode();
  if (mode === 'mock') return authority === order.payment.authority ? { ok: true, refId: 'MOCK-' + order.id } : { ok: false };
  if (mode !== 'zarinpal') return { ok: false };
  try {
    const r = await fetch(`${host()}/pg/v4/payment/verify.json`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ merchant_id: process.env.ZARINPAL_MERCHANT_ID, amount: order.total * 10, authority }),
    });
    const j = await r.json();
    return j?.data?.code === 100 || j?.data?.code === 101 ? { ok: true, refId: j.data.ref_id } : { ok: false };
  } catch {
    return { ok: false };
  }
}

/** آدرس عمومی سایت (پشت پروکسی هم درست کار کند) */
export function originOf(req: Request) {
  if (process.env.NEXT_PUBLIC_SITE_URL && process.env.NODE_ENV === 'production') return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const h = req.headers;
  const proto = h.get('x-forwarded-proto') ?? new URL(req.url).protocol.replace(':', '');
  return `${proto}://${h.get('x-forwarded-host') ?? h.get('host')}`;
}
