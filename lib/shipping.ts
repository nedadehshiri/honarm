import type { Settings, Tier } from './settings';

// منطق دقیق افزونه honarm-shipping وردپرس:
// ۱) وزن محصولات (گرم) جمع زده می‌شود  ۲) بر اساس همان وزن، وزن بسته‌بندی انتخاب می‌شود
// ۳) وزن نهایی = محصولات + بسته‌بندی، و تعرفه از روی وزن نهایی انتخاب می‌شود
const tierOf = (g: number): Tier => (g <= 1000 ? 'small' : g <= 3000 ? 'medium' : 'large');

export type Weight = { products: number; packaging: number; total: number; tier: Tier };
export function weightOf(productsGrams: number, s: Settings): Weight {
  const packaging = Math.max(0, s.shipping.packaging[tierOf(productsGrams)]);
  const total = productsGrams + packaging;
  return { products: productsGrams, packaging, total, tier: tierOf(total) };
}

const norm = (v: string) =>
  v.toLowerCase().replace(/ي/g, 'ی').replace(/ى/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\s\-_،,]/g, '');
/** پیک فقط برای شهر تهران؛ چون فقط آدرس کامل داریم، نام تهران باید در ابتدای آدرس بیاید */
export const isTehran = (address: string) => /تهران|tehran/.test(norm(address).slice(0, 30));

export type ShippingOption = { key: string; title: string; cost: number };
export function shippingOptions(productsGrams: number, address: string, s: Settings): { weight: Weight; options: ShippingOption[] } {
  const weight = weightOf(productsGrams, s);
  const tehran = isTehran(address);
  const options = s.shipping.methods
    .filter((m) => m.enabled && (!m.tehranOnly || tehran) && m.costs[weight.tier] > 0)
    .map((m) => ({ key: m.key, title: m.title, cost: m.costs[weight.tier] }));
  return { weight, options };
}

export const formatWeight = (g: number) => (g >= 1000 ? `${(g / 1000).toLocaleString('fa-IR', { maximumFractionDigits: 2 })} کیلوگرم` : `${Math.round(g).toLocaleString('fa-IR')} گرم`);
