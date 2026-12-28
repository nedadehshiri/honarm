import { NextResponse } from 'next/server';
import { getPublished } from '@/lib/db';
import { originOf } from '@/lib/payment';
import { authenticate, buildResponse } from '@/lib/torob';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// آدرس عمومی: POST /wp-json/wcpe/v1/products (با rewrite در next.config.mjs)
const wpError = (status: number, code: string, message: string) =>
  NextResponse.json({ code, message, data: { status } }, { status });

const bool = (v: string | null) => ['1', 'true', 'on', 'yes'].includes((v ?? '').toLowerCase());

export async function POST(req: Request) {
  const origin = originOf(req);
  const auth = await authenticate(req, origin);
  if (!auth.ok) return wpError(auth.status, auth.code, auth.message);

  // مثل وردپرس: پارامترها از query و بدنه (JSON یا فرم) خوانده می‌شوند
  const params = new URL(req.url).searchParams;
  const body: Record<string, string> = {};
  const ct = req.headers.get('content-type') ?? '';
  try {
    if (ct.includes('json')) Object.entries(await req.json()).forEach(([k, v]) => (body[k] = String(v)));
    else if (ct.includes('form')) new URLSearchParams(await req.text()).forEach((v, k) => (body[k] = v));
  } catch {}
  const get = (k: string) => params.get(k) ?? body[k] ?? null;

  const ids = (get('products') ?? '').split(',').map((s) => parseInt(s, 10)).filter(Number.isFinite);
  const slugs = (get('slugs') ?? '').split(',').map((s) => { try { return decodeURIComponent(s).trim(); } catch { return s.trim(); } }).filter(Boolean);
  const res = buildResponse(await getPublished(), {
    variation: bool(get('variation')), limit: parseInt(get('limit') ?? '0', 10) || 0, page: parseInt(get('page') ?? '1', 10) || 1, ids, slugs,
  }, origin);
  return NextResponse.json(res.body, { status: res.status });
}
