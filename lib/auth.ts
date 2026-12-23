// کار با Web Crypto تا هم در middleware (Edge) و هم در route handler (Node) اجرا شود
export const COOKIE = 'honarm_admin';
const WEEK = 7 * 24 * 3600;

const secret = () => process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'dev-secret' : '');
export const adminPassword = () => process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'admin123' : '');

async function hmac(msg: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const same = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
};

export async function passwordOk(input: string) {
  const pw = adminPassword();
  if (!pw) return false;
  return same(await hmac('pw:' + input), await hmac('pw:' + pw));
}
export async function makeToken() {
  const exp = String(Math.floor(Date.now() / 1000) + WEEK);
  return `${exp}.${await hmac(exp)}`;
}
export async function verifyToken(token?: string) {
  if (!token || !secret()) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return same(sig, await hmac(exp));
}
// Secure فقط وقتی که سایت واقعاً روی HTTPS است، وگرنه مرورگر کوکی را رد می‌کند و ورود ممکن نمی‌شود
export const cookieOptions = (req: Request) => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: new URL(req.url).protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https',
  path: '/',
  maxAge: WEEK,
});
