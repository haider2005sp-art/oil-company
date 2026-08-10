'use client';
import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function CareersPage() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetch('/api/jobs/public').then((r) => (r.ok ? r.json() : [])).then(setJobs);
  }, []);

  return (
    <>
      <Navbar />
      <section className="pt-40 pb-20 px-6 max-w-5xl mx-auto">
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 gold-gradient-text">انضم إلينا</h1>
        <p className="text-gray-400 mb-12 max-w-2xl">استكشف الفرص الوظيفية المتاحة حالياً في [COMPANY NAME].</p>

        <div className="space-y-4">
          {jobs.length === 0 && <p className="text-gray-500">لا توجد وظائف متاحة حالياً.</p>}
          {jobs.map((j) => (
            <div key={j.id} className="card flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h3 className="font-semibold text-lg">{j.titleAr}</h3>
                <p className="text-sm text-gray-400">{j.department} · {j.location} · {j.employmentType}</p>
              </div>
              <a href={`/careers/${j.id}`} className="btn-outline text-sm">التفاصيل والتقديم</a>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}
