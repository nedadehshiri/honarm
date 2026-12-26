export type Tier = 'small' | 'medium' | 'large';
export type ShippingMethod = { key: string; title: string; enabled: boolean; tehranOnly: boolean; costs: Record<Tier, number> };
export type Settings = {
  minOrder: number;
  colors: { name: string; hex: string }[];
  shipping: { packaging: Record<Tier, number>; methods: ShippingMethod[] };
};
