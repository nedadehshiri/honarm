/** @type {import('next').NextConfig} */

// آدرس‌های سایت وردپرسی قبلی که ممکن است در ترب، گوگل یا لینک‌های دیگران مانده باشند
const old = (source, destination) => ({ source, destination, permanent: true });

const nextConfig = {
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
