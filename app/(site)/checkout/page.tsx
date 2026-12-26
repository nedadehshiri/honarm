import type { Metadata } from 'next';
import CheckoutForm from '@/components/CheckoutForm';

export const metadata: Metadata = { title: 'تکمیل سفارش', robots: { index: false } };

export default function Checkout() {
  return (
    <section className="page">
      <div className="crumb">خانه / سبد خرید / <b>تکمیل سفارش</b></div>
      <h2 style={{ marginBottom: '1.5rem' }}>تکمیل سفارش</h2>
      <CheckoutForm />
    </section>
  );
}
