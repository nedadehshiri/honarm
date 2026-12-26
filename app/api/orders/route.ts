import { NextResponse } from 'next/server';
import { createOrder } from '@/lib/order-service';
import { getSettings, mutateOrders } from '@/lib/db';
import { originOf, requestPayment } from '@/lib/payment';

// محدودیت ساده برای جلوگیری از ساخت انبوه سفارش (در حافظه)
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now); hits.set(ip, recent);
  return recent.length > 8;
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (limited(ip)) return NextResponse.json({ error: 'تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.' }, { status: 429 });
  // حالت «فقط ثبت سفارش»: بدون درگاه، سفارش مستقیم ثبت می‌شود و مشتری به صفحه خلاصه می‌رود
  const manual = (await getSettings()).payment.mode === 'manual';
  const res = await createOrder(await req.json().catch(() => null), manual ? 'placed' : 'pending');
  if ('error' in res) return NextResponse.json({ error: res.error }, { status: 400 });
  const { order } = res;
  if (manual) return NextResponse.json({ url: `/order/${order.token}`, token: order.token });

  const pay = await requestPayment(order, originOf(req));
  if ('error' in pay) {
    await mutateOrders((l) => ({ list: l.map((o) => (o.id === order.id ? { ...o, status: 'failed' as const } : o)), result: null }));
    return NextResponse.json({ error: pay.error }, { status: 502 });
  }
  await mutateOrders((l) => ({ list: l.map((o) => (o.id === order.id ? { ...o, payment: { ...o.payment, authority: pay.authority } } : o)), result: null }));
  return NextResponse.json({ url: pay.url, token: order.token });
}
