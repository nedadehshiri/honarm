import 'server-only';
import { createPublicKey, verify } from 'crypto';
import { productPublicPath, type Product, type VariantOption } from './products';

// سازگار با افزونه رسمی «استخراج محصولات ووکامرس برای ترب» (wcpe/v1، نسخه torob_woocommerce_products_v1)
// که فروشگاه قبلاً با آن به ترب وصل بود: ترب همان آدرس و همان قالب پاسخ را می‌خواند.
const API_VERSION = 'torob_woocommerce_products_v1';
// کلید عمومی Ed25519 ترب (از کد افزونه رسمی). فقط برای تست قابل جایگزینی است.
const TOROB_PUBLIC_KEY = process.env.TOROB_PUBLIC_KEY || 't6Mu4T0pBORY11W+QeM35UsmLO3vsf+6yKpFDEImFk0=';
const ED25519_SPKI_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');
const TOKEN_VALIDATION_ENDPOINT = 'https://extractor.torob.com/validate_token/';

export type AuthResult = { ok: true } | { ok: false; status: number; code: string; message: string };
const fail = (status: number, code: string, message: string): AuthResult => ({ ok: false, status, code, message });

/** دامنه مورد انتظار در توکن: میزبان سایت بدون www و با پورت غیراستاندارد */
export function siteDomain(origin: string) {
  const u = new URL(origin);
  return u.host.replace(/^www\./, '');
}

const b64u = (s: string) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');

function verifyJwt(token: string, audience: string): AuthResult {
  const parts = token.split('.');
  if (parts.length !== 3) return fail(401, 'invalid_token', 'Wrong number of segments');
  try {
    const header = JSON.parse(b64u(parts[0]).toString('utf8'));
    const payload = JSON.parse(b64u(parts[1]).toString('utf8'));
    if (header.alg !== 'EdDSA') return fail(401, 'invalid_token', 'Incorrect key for this algorithm');
    const key = createPublicKey({ key: Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(TOROB_PUBLIC_KEY, 'base64')]), format: 'der', type: 'spki' });
    if (!verify(null, Buffer.from(`${parts[0]}.${parts[1]}`), key, b64u(parts[2]))) return fail(401, 'invalid_token', 'Signature verification failed');
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.nbf === 'number' && payload.nbf > now) return fail(401, 'token_nbf', 'Cannot handle token with nbf prior to ' + payload.nbf);
    if (typeof payload.exp === 'number' && payload.exp <= now) return fail(401, 'token_expired', 'Token has expired');
    if (typeof payload.aud !== 'string' || payload.aud !== audience) return fail(401, 'token_invalid_aud', 'Invalid audience');
    return { ok: true };
  } catch {
    return fail(401, 'invalid_token', 'JWT validation failed');
  }
}

export async function authenticate(req: Request, origin: string): Promise<AuthResult> {
  const token = (req.headers.get('x-torob-token') ?? '').trim();
  const version = (req.headers.get('x-torob-token-version') ?? '').trim();
  if (!token) return fail(401, 'missing_token', 'X-Torob-Token header is required');
  if (!version) return fail(401, 'missing_token', 'X-Torob-Token-Version header is required');
  const domain = siteDomain(origin);
  if (version === '1') return verifyJwt(token, domain);
  // نسخه‌های دیگر توکن را خود ترب اعتبارسنجی می‌کند
  try {
    const r = await fetch(TOKEN_VALIDATION_ENDPOINT, {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(12000),
      body: new URLSearchParams({ token, shop_domain: domain, token_version: version }),
    });
    if (r.status >= 500) return fail(500, 'validation_service_error', 'Torob validation service returned a server error');
    const j = await r.json().catch(() => ({}));
    return j?.success === true ? { ok: true } : fail(401, 'invalid_token', j?.error?.message ?? 'The provided Torob token is invalid');
  } catch {
    return fail(500, 'connection_failed', 'Could not connect to the Torob validation service');
  }
}

// ---------- محصولات ----------
const rial = (toman: number | null) => (toman == null ? '' : String(toman * 10)); // مثل ووکامرس قبلی که واحدش ریال بود
const plain = (s: string) => s.replace(/\*\*/g, '').replace(/^- /gm, '').replace(/\s+/g, ' ').trim();
export const variantId = (p: Product, o: VariantOption, i: number) => o.id ?? 1_000_000 + p.id * 100 + i + 1;

function common(p: Product, origin: string) {
  const imgs = p.images.map((i) => origin + i);
  const cat = ['شیشه‌ای', 'فانتزی', 'گل و روبیک', 'ساده و استوانه‌ای', 'پک هدیه'].includes(p.category) ? 'شمع' : p.category;
  return {
    title: p.title, subtitle: '', category_name: cat,
    image_links: imgs, image_link: imgs[0] ?? null,
    short_desc: plain(p.description.split(/\n{2,}/).find((b) => b.trim() && !b.trim().startsWith('- ')) ?? '').slice(0, 300),
    date_added: null, date_updated: null, guarantee: '',
  };
}

export function productEntry(p: Product, origin: string) {
  const url = origin + productPublicPath(p);
  const spec: Record<string, string> = {};
  for (const a of p.attributes) spec[a.name] = a.value.split('|').map((v) => v.trim()).filter(Boolean).join(', ');
  let current = rial(p.salePrice ?? p.price), old = rial(p.price);
  let type = 'simple';
  if (p.variants?.options.length) {
    type = 'variable';
    const first = p.variants.options[0];
    current = old = rial(first.price);
    spec[p.variants.name] = p.variants.options.map((o) => o.label).join(', ');
  }
  return {
    ...common(p, origin), parent_id: 0, page_unique: p.id, availability: p.inStock ? 'instock' : 'outofstock',
    current_price: current, old_price: old, page_url: url, spec: Object.keys(spec).length ? [spec] : [], product_type: type,
  };
}

export function variationEntry(p: Product, o: VariantOption, i: number, origin: string) {
  const url = `${origin}${productPublicPath(p)}?variant=${encodeURIComponent(o.label)}`;
  return {
    ...common(p, origin), parent_id: p.id, page_unique: variantId(p, o, i), availability: p.inStock ? 'instock' : 'outofstock',
    current_price: rial(o.price), old_price: rial(o.price), page_url: url, spec: [{ [p.variants!.name]: o.label }], product_type: 'variation',
  };
}

type Item = { id: number; p: Product; o?: VariantOption; i?: number };

export function buildResponse(products: Product[], q: { variation: boolean; limit: number; page: number; ids: number[]; slugs: string[] }, origin: string) {
  const meta = {
    wordpress_version: null, php_version: null, plugin_version: '2.3.1', woocommerce_version: null, beta_test_plugin_version: null,
    libsodium_version: null, hpos_enabled: false, platform: 'honarm-nextjs',
    options: { order_status_enabled: false, orders_list_api_enabled: false, product_page_webhook_enabled: false, has_torob_token: false, torob_token_set_at: null },
  };
  const variations = (p: Product) => (p.variants?.options ?? []).map((o, i): Item => ({ id: variantId(p, o, i), p, o, i }));

  if (q.ids.length) {
    const all = products.flatMap(variations);
    if (q.ids.some((id) => all.some((v) => v.id === id))) return { status: 400 as const, body: { error: 'Product variations are not supported for single product requests.' } };
    const out = q.ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p).map((p) => productEntry(p, origin));
    return { status: 200 as const, body: { products: out, api_version: API_VERSION, metadata: meta } };
  }
  if (q.slugs.length) {
    const out = q.slugs.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => !!p).map((p) => productEntry(p, origin));
    return { status: 200 as const, body: { products: out, api_version: API_VERSION, metadata: meta } };
  }
  // فهرست صفحه‌بندی‌شده؛ مرتب بر اساس شناسه نزولی مثل WP_Query قبلی
  const items: Item[] = products.flatMap((p) => [{ id: p.id, p } as Item, ...(q.variation ? variations(p) : [])]).sort((a, b) => b.id - a.id);
  const limit = q.limit > 0 ? Math.min(q.limit, 500) : items.length || 1;
  const page = Math.max(1, q.page || 1);
  const slice = items.slice((page - 1) * limit, page * limit);
  const out = slice.flatMap((it) => {
    if (it.o) return [variationEntry(it.p, it.o, it.i!, origin)];
    if (q.variation && it.p.variants?.options.length) return []; // در حالت variation، خود محصول متغیر حذف می‌شود
    return [productEntry(it.p, origin)];
  });
  return { status: 200 as const, body: { count: items.length, current_page: page, max_pages: Math.ceil(items.length / limit), products: out, api_version: API_VERSION, metadata: meta } };
}
