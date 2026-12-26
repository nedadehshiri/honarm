export type Tier = 'small' | 'medium' | 'large';
export type ShippingMethod = { key: string; title: string; enabled: boolean; tehranOnly: boolean; costs: Record<Tier, number> };
export type PaymentMode = 'online' | 'manual';
export type Settings = {
  payment: { mode: PaymentMode; instructions: string };
  minOrder: number;
  colors: { name: string; hex: string }[];
  shipping: { packaging: Record<Tier, number>; methods: ShippingMethod[] };
};
