'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
  const router = useRouter();
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    if (r.ok) { router.replace('/admin'); router.refresh(); return; }
    setErr((await r.json().catch(() => ({}))).error ?? 'خطا در ورود'); setBusy(false);
  }
  return (
    <form className="adm-login" onSubmit={submit}>
      <div className="adm-logo" style={{ fontSize: '1.6rem' }}>HONARM</div>
      <p>ورود به پنل مدیریت</p>
      <input type="password" autoFocus placeholder="رمز عبور" value={pw} onChange={(e) => setPw(e.target.value)} aria-label="رمز عبور" />
      {err && <div className="adm-err" role="alert">{err}</div>}
      <button className="adm-btn" disabled={busy || !pw}>{busy ? 'در حال ورود…' : 'ورود'}</button>
    </form>
  );
}
