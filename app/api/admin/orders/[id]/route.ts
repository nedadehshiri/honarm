import { NextResponse } from 'next/server';
import { safe } from '@/lib/api';
import { updateOrder } from '@/lib/db';
import { STATUS_LABEL, type OrderStatus } from '@/lib/orders';

export const PUT = safe(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const status = b?.status as OrderStatus;
  if (!(status in STATUS_LABEL)) return NextResponse.json({ error: 'وضعیت نامعتبر است.' }, { status: 400 });
  const tracking = String(b?.trackingCode ?? '').trim().slice(0, 60);
  const found = await updateOrder(id, (o) => ({ ...o, status, trackingCode: tracking || undefined }));
  return found ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'سفارش پیدا نشد.' }, { status: 404 });
}, { admin: true });
