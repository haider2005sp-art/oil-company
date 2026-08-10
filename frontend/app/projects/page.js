'use client';
import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', category: '', country: '', status: '' });

  async function load() {
    setLoading(true);
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    const res = await fetch(`/api/projects/public?${params.toString()}`);
    setProjects(res.ok ? await res.json() : []);
    setLoading(false);
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  return (
    <>
      <Navbar />
      <section className="pt-40 pb-20 px-6 max-w-7xl mx-auto">
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 gold-gradient-text">مشاريعنا</h1>
        <p className="text-gray-400 mb-10 max-w-2xl">استكشف مشاريعنا الحالية والمكتملة عبر مختلف المناطق ومجالات العمل.</p>

        <form
          onSubmit={(e) => { e.preventDefault(); load(); }}
          className="grid md:grid-cols-5 gap-3 mb-12"
        >
          <input
            placeholder="بحث..."
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            className="bg-charcoal-light border border-white/10 rounded px-4 py-2.5 md:col-span-2"
          />
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="bg-charcoal-light border border-white/10 rounded px-4 py-2.5"
          >
            <option value="">كل الحالات</option>
            <option value="PLANNING">التخطيط</option>
            <option value="UNDER_DEVELOPMENT">قيد التطوير</option>
            <option value="ACTIVE">نشط</option>
            <option value="COMPLETED">مكتمل</option>
            <option value="SUSPENDED">متوقف</option>
          </select>
          <input
            placeholder="الدولة"
            value={filters.country}
            onChange={(e) => setFilters((f) => ({ ...f, country: e.target.value }))}
            className="bg-charcoal-light border border-white/10 rounded px-4 py-2.5"
          />
          <button className="btn-gold">تصفية</button>
        </form>

        {loading ? (
          <p className="text-gray-500">جارٍ التحميل...</p>
        ) : projects.length === 0 ? (
          <p className="text-gray-500">لا توجد مشاريع مطابقة.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {projects.map((p) => (
              <a key={p.id} href={`/projects/${p.id}`} className="card block text-start">
                <div className="h-40 bg-gradient-to-br from-petrol to-charcoal rounded mb-4" />
                <h3 className="font-semibold text-lg mb-1">{p.nameAr}</h3>
                <p className="text-sm text-gray-400 mb-1">{p.location} · {p.category}</p>
                <span className="inline-block text-xs px-2 py-1 rounded bg-gold/10 text-gold">{p.status}</span>
              </a>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </>
  );
}
