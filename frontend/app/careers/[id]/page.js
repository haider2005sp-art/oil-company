'use client';
import { useEffect, useState } from 'react';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';

export default function JobDetailsPage({ params }) {
  const [job, setJob] = useState(null);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', coverLetter: '' });
  const [status, setStatus] = useState(null);

  useEffect(() => {
    fetch(`/api/jobs/public/${params.id}`).then((r) => (r.ok ? r.json() : null)).then(setJob);
  }, [params.id]);

  async function handleApply(e) {
    e.preventDefault();
    const res = await fetch(`/api/jobs/public/${params.id}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setStatus(res.ok ? 'success' : 'error');
  }

  if (!job) {
    return (
      <>
        <Navbar />
        <div className="pt-40 text-center text-gray-500">جارٍ التحميل...</div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <section className="pt-40 pb-20 px-6 max-w-4xl mx-auto">
        <h1 className="font-display text-3xl font-bold mb-2">{job.titleAr}</h1>
        <p className="text-gray-400 mb-10">{job.department} · {job.location} · {job.employmentType}</p>

        <div className="grid md:grid-cols-2 gap-10">
          <div className="space-y-6 text-gray-300 text-sm leading-relaxed">
            <div><h3 className="text-gold font-semibold mb-2">الوصف الوظيفي</h3>{job.descriptionAr}</div>
            <div><h3 className="text-gold font-semibold mb-2">المتطلبات</h3>{job.requirementsAr}</div>
          </div>

          <form onSubmit={handleApply} className="card space-y-4">
            <h3 className="font-semibold mb-2">التقديم على الوظيفة</h3>
            <input required placeholder="الاسم الكامل" value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            <input required type="email" placeholder="البريد الإلكتروني" value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            <input placeholder="رقم الهاتف" value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            <textarea placeholder="رسالة تعريفية" rows={4} value={form.coverLetter}
              onChange={(e) => setForm((f) => ({ ...f, coverLetter: e.target.value }))}
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            {status === 'success' && <p className="text-green-400 text-sm">تم إرسال طلبك بنجاح.</p>}
            {status === 'error' && <p className="text-red-400 text-sm">حدث خطأ، حاول مرة أخرى.</p>}
            <button className="btn-gold w-full">إرسال الطلب</button>
          </form>
        </div>
      </section>
      <Footer />
    </>
  );
}
