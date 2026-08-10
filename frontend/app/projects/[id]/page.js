'use client';
import { useEffect, useState } from 'react';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';

export default function ProjectDetailsPage({ params }) {
  const [project, setProject] = useState(null);

  useEffect(() => {
    fetch(`/api/projects/public/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setProject);
  }, [params.id]);

  if (!project) {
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
      <section className="pt-40 pb-20 px-6 max-w-5xl mx-auto">
        <span className="inline-block text-xs px-2 py-1 rounded bg-gold/10 text-gold mb-4">{project.status}</span>
        <h1 className="font-display text-4xl font-bold mb-6">{project.nameAr}</h1>
        <div className="h-72 bg-gradient-to-br from-petrol to-charcoal rounded mb-8" />

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <p className="text-gray-300 leading-relaxed mb-6">{project.descriptionAr}</p>
            <p className="text-gray-400 leading-relaxed">{project.detailsAr}</p>
          </div>
          <div className="card h-fit space-y-3 text-sm">
            <div><span className="text-gray-500">الموقع:</span> {project.location || '—'}</div>
            <div><span className="text-gray-500">الدولة:</span> {project.country || '—'}</div>
            <div><span className="text-gray-500">النوع:</span> {project.category || '—'}</div>
            <div><span className="text-gray-500">نسبة الإنجاز:</span> {project.completionPct}%</div>
            <div><span className="text-gray-500">تاريخ البداية:</span> {project.startDate ? new Date(project.startDate).toLocaleDateString('ar') : '—'}</div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
