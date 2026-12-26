export type OrderStatus = 'placed' | 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'failed' | 'cancelled';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: 'ثبت‌شده (در انتظار پرداخت/هماهنگی)',
  pending: 'در انتظار پرداخت', paid: 'پرداخت‌شده', processing: 'در حال آماده‌سازی', shipped: 'ارسال‌شده',
  delivered: 'تحویل‌شده', failed: 'پرداخت ناموفق', cancelled: 'لغو‌شده',
};

export type OrderLine = {
  productId: number; title: string; image: string | null; color?: string; colorHex?: string; variant?: string;
  qty: number; unitPrice: number; weight: number;
};

export type Order = {
  id: number;
  number: string;            // مثل HN-1001
  token: string;             // آدرس غیرقابل‌حدس صفحه تشکر
  createdAt: string;
  status: OrderStatus;
  customer: { firstName: string; lastName: string; phone: string; address: string };
  lines: OrderLine[];
  shipping: { key: string; title: string; cost: number; productsGrams: number; packagingGrams: number; totalGrams: number };
  subtotal: number;
  total: number;
  payment: { authority?: string; refId?: string | number; paidAt?: string };
  trackingCode?: string;
};
