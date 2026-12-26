import { NextResponse } from 'next/server';
import { mutateOrders } from '@/lib/db';
import { STATUS_LABEL, type OrderStatus } from '@/lib/orders';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const status = b?.status as OrderStatus;
  if (!(status in STATUS_LABEL)) return NextResponse.json({ error: 'وضعیت نامعتبر است.' }, { status: 400 });
  const tracking = String(b?.trackingCode ?? '').trim().slice(0, 60);
  const found = await mutateOrders((l) => {
    const hit = l.some((o) => o.id === id);
    return { list: l.map((o) => (o.id === id ? { ...o, status, trackingCode: tracking || undefined } : o)), result: hit };
  });
  return found ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'سفارش پیدا نشد.' }, { status: 404 });
}
