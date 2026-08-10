'use client';
import { useEffect, useState } from 'react';

const CARDS = [
  { key: 'projects', label: 'Projects' },
  { key: 'services', label: 'Services' },
  { key: 'openJobs', label: 'Open Positions' },
  { key: 'applications', label: 'Applications' },
  { key: 'messages', label: 'Messages' },
  { key: 'users', label: 'Users' },
];

export default function AdminDashboardHome() {
  const [stats, setStats] = useState({});

  useEffect(() => {
    // ملاحظة: هذا يفترض وجود endpoint مجمّع /api/admin/overview
    // (سيُبنى في الخطوة التالية) — حالياً نعرض القيم بشكل آمن كـ 0
    const token = localStorage.getItem('token');
    fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : {}))
      .then(setStats)
      .catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">لوحة التحكم الرئيسية</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {CARDS.map((c) => (
          <div key={c.key} className="bg-[#141519] border border-white/10 rounded-md p-5">
            <div className="text-3xl font-display font-bold text-gold mb-1">{stats[c.key] ?? '—'}</div>
            <div className="text-xs text-gray-400">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid md:grid-cols-2 gap-6">
        <div className="bg-[#141519] border border-white/10 rounded-md p-5">
          <h2 className="font-semibold mb-4">آخر النشاطات</h2>
          <p className="text-sm text-gray-500">راجع سجل النشاطات الكامل من قائمة "Activity Logs".</p>
        </div>
        <div className="bg-[#141519] border border-white/10 rounded-md p-5">
          <h2 className="font-semibold mb-4">تنبيهات الصيانة الذكية</h2>
          <p className="text-sm text-gray-500">
            راجع تنبيهات الذكاء الاصطناعي من قائمة "Maintenance" — تأكد أولاً من إضافة مفتاح AI في
            Settings → AI Integration.
          </p>
        </div>
      </div>
    </div>
  );
}
