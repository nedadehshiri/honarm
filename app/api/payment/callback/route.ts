import { NextResponse } from 'next/server';
import { mutateOrders, findOrderByToken } from '@/lib/db';
import { originOf, verifyPayment } from '@/lib/payment';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get('order') ?? '';
  const authority = url.searchParams.get('Authority') ?? '';
  const ok = url.searchParams.get('Status') === 'OK';
  const back = (t: string) => NextResponse.redirect(`${originOf(req)}/order/${t}`, 303);

  const order = token ? await findOrderByToken(token) : null;
  if (!order) return NextResponse.redirect(`${originOf(req)}/`, 303);
  if (order.status !== 'pending' && order.status !== 'failed') return back(token); // قبلاً نهایی شده

  if (ok && authority && authority === order.payment.authority) {
    const v = await verifyPayment(order, authority);
    if (v.ok) {
      await mutateOrders((l) => ({ list: l.map((o) => (o.id === order.id && (o.status === 'pending' || o.status === 'failed') ? { ...o, status: 'paid' as const, payment: { ...o.payment, refId: v.refId, paidAt: new Date().toISOString() } } : o)), result: null }));
      return back(token);
    }
  }
  await mutateOrders((l) => ({ list: l.map((o) => (o.id === order.id && o.status === 'pending' ? { ...o, status: 'failed' as const } : o)), result: null }));
  return back(token);
}
