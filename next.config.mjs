/** @type {import('next').NextConfig} */

// آدرس‌های سایت وردپرسی قبلی که ممکن است در ترب، گوگل یا لینک‌های دیگران مانده باشند
const old = (source, destination) => ({ source, destination, permanent: true });

// هدرهای امنیتی. CSP فقط در production فعال است (حالت توسعه به eval نیاز دارد).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://trustseal.enamad.ir https://*.enamad.ir",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const baseHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=15552000' },
  ...(process.env.NODE_ENV === 'production' ? [{ key: 'Content-Security-Policy', value: csp }] : []),
];
// صفحه‌های حاوی اطلاعات شخصی: کش نشوند و آدرسشان به سایت دیگری لو نرود
const privateHeaders = [
  { key: 'Cache-Control', value: 'no-store, max-age=0' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
];

const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: baseHeaders },
      { source: '/order/:path*', headers: privateHeaders },
      { source: '/checkout', headers: privateHeaders },
      { source: '/admin/:path*', headers: privateHeaders },
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0' }] },
    ];
  },
  images: { formats: ['image/avif', 'image/webp'] },
  async redirects() {
    return [
      old('/product-category/:path*', '/shop'),
      old('/product-tag/:path*', '/shop'),
      old('/contact-us', '/contact'),
      old('/about-us', '/about'),
      old('/terms-and-conditions', '/terms'),
      old('/privacy-policy', '/privacy'),
      old('/refund_returns', '/refund'),
      old('/cart', '/checkout'),
      old('/my-account', '/shop'),
      old('/thank-you', '/'),
      old('/blog', '/'),
      old('/feed', '/'),
      old('/wp-sitemap.xml', '/sitemap.xml'),
      old('/sitemap_index.xml', '/sitemap.xml'),
      old('/product-sitemap.xml', '/sitemap.xml'),
      // لینک کوتاه وردپرس: /?p=64 یا /?post_type=product&p=64
      { source: '/', has: [{ type: 'query', key: 'p', value: '(?<pid>\\d+)' }], destination: '/product/:pid', permanent: true },
    ];
  },
};
export default nextConfig;
