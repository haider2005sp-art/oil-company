'use client';
import { useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await fetch('/api/contact/public', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setStatus('success');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } else {
      setStatus('error');
    }
  }

  return (
    <>
      <Navbar />
      <section className="pt-40 pb-20 px-6 max-w-6xl mx-auto">
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 gold-gradient-text">تواصل معنا</h1>
        <p className="text-gray-400 mb-12 max-w-2xl">نسعد بتواصلكم معنا لأي استفسار أو فرصة تعاون.</p>

        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <div className="card mb-6 space-y-3 text-sm">
              <div><span className="text-gold">الهاتف:</span> [PHONE]</div>
              <div><span className="text-gold">البريد:</span> [EMAIL]</div>
              <div><span className="text-gold">العنوان:</span> [ADDRESS]</div>
            </div>
            <div className="h-64 rounded bg-white/5 flex items-center justify-center text-gray-500 text-sm">
              [Google Maps Embed]
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card space-y-4">
            <input required placeholder="الاسم" value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            <input required type="email" placeholder="البريد الإلكتروني" value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            <input placeholder="رقم الهاتف" value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            <input placeholder="الموضوع" value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            <textarea required placeholder="الرسالة" rows={5} value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            {status === 'success' && <p className="text-green-400 text-sm">تم إرسال رسالتك بنجاح.</p>}
            {status === 'error' && <p className="text-red-400 text-sm">حدث خطأ، حاول مرة أخرى.</p>}
            <button className="btn-gold w-full">إرسال</button>
          </form>
        </div>
      </section>
      <Footer />
    </>
  );
}
