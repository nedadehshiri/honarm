# هنرم (honarm.ir)

فروشگاه شمع‌های دست‌ساز با Next.js 15 (App Router)، React 19، Motion، GSAP + ScrollTrigger، Lenis و Zustand.

## اجرا
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## ساختار
- `data/products.json` : ۴۳ محصول واردشده از بک‌آپ وردپرس (قیمت‌ها به تومان)
- `public/products/` : تصاویر بهینه‌شده (webp)
- `app/` : صفحه اصلی، `/shop`، `/product/[id]` (تولید استاتیک)
- `components/` : Hero (GSAP)، Shell (Lenis)، ProductCard/Grid، CartDrawer (Motion)
- `lib/cart.ts` : سبد خرید (Zustand، ذخیره در localStorage)
- `app/globals.css` : رنگ‌ها و فونت‌ها در متغیرهای `:root` (زرشکی `#6e0718`، بژ `#b9aa96`)

## افزودن/ویرایش محصول
فعلاً `data/products.json` را ویرایش کنید (یا بعداً به Sanity/Payload/Supabase وصل کنید؛ فقط `lib/products.ts` عوض می‌شود).

## کارهای باقی‌مانده
1. **درگاه پرداخت**: دکمه «ادامه و ثبت سفارش» فعلاً پیام نمایشی می‌دهد. یک Route Handler در `app/api/checkout/route.ts` بسازید که سبد را بگیرد و درخواست `payment/request` زرین‌پال را بزند، سپس کاربر را به StartPay بفرستد و در callback مبلغ را verify کنید.
2. **ذخیره سفارش‌ها**: Prisma + PostgreSQL (یا Supabase).
3. **عکس برند**: روی عکس چند شمع شیشه‌ای برچسب «LUMAH CANDLES» دیده می‌شود.
4. `NEXT_PUBLIC_SITE_URL=https://honarm.ir` را در محیط production تنظیم کنید.
