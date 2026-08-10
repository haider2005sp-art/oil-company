'use client';
import { useState } from 'react';

export default function AdminLoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل تسجيل الدخول');

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = '/admin';
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0c0e] px-6" dir="rtl">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full border border-gold flex items-center justify-center text-gold font-bold mx-auto mb-4">
            [L]
          </div>
          <h1 className="text-xl font-display font-bold">لوحة تحكم [COMPANY NAME]</h1>
          <p className="text-gray-500 text-sm mt-1">سجّل الدخول للمتابعة</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#141519] border border-white/10 rounded-md p-6 space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">البريد الإلكتروني</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5 outline-none focus:border-gold"
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">كلمة المرور</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5 outline-none focus:border-gold"
              placeholder="••••••••"
            />
          </div>

          {error && <div className="text-sm text-red-400 bg-red-500/10 rounded px-3 py-2">{error}</div>}

          <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50">
            {loading ? 'جارٍ الدخول...' : 'تسجيل الدخول'}
          </button>
        </form>
      </div>
    </div>
  );
}
