export default function NotFound() {
  return (
    <section style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '2rem' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--disp)', fontSize: '2.6rem', color: 'var(--wine)' }}>این صفحه پیدا نشد</h2>
        <p style={{ margin: '1rem 0 2rem', color: 'var(--mute)' }}>شاید آدرس را اشتباه وارد کرده‌اید.</p>
        <a className="btn solid" href="/">برگشت به خانه</a>
      </div>
    </section>
  );
}
