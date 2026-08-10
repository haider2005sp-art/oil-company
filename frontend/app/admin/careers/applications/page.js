'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '../../../../lib/api';

const STATUSES = ['NEW', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'ACCEPTED', 'REJECTED'];
const STATUS_LABEL = {
  NEW: 'جديد', REVIEWING: 'قيد المراجعة', SHORTLISTED: 'القائمة المختصرة',
  INTERVIEW: 'مقابلة', ACCEPTED: 'مقبول', REJECTED: 'مرفوض',
};

export default function ApplicationsAdminPage() {
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const qs = statusFilter ? `?status=${statusFilter}` : '';
    setRows(await adminFetch(`/api/applications${qs}`));
    setLoading(false);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [statusFilter]);

  async function changeStatus(id, status) {
    await adminFetch(`/api/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">طلبات التوظيف</h1>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-black/40 border border-white/10 rounded px-4 py-2 text-sm">
          <option value="">كل الحالات</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>

      {loading ? <p className="text-gray-500">جارٍ التحميل...</p> : (
        <div className="bg-[#141519] border border-white/10 rounded-md overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-xs">
                <th className="text-start px-4 py-3">المتقدم</th>
                <th className="text-start px-4 py-3">الوظيفة</th>
                <th className="text-start px-4 py-3">البريد</th>
                <th className="text-start px-4 py-3">التاريخ</th>
                <th className="text-start px-4 py-3">الحالة</th>
                <th className="text-start px-4 py-3">CV</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-gray-500 py-10">لا توجد طلبات.</td></tr>
              ) : rows.map((a) => (
                <tr key={a.id} className="border-b border-white/5">
                  <td className="px-4 py-3">{a.fullName}</td>
                  <td className="px-4 py-3 text-gray-400">{a.job?.titleAr}</td>
                  <td className="px-4 py-3 text-gray-400">{a.email}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(a.createdAt).toLocaleDateString('ar')}</td>
                  <td className="px-4 py-3">
                    <select value={a.status} onChange={(e) => changeStatus(a.id, e.target.value)}
                      className="bg-black/40 border border-white/10 rounded px-2 py-1 text-xs">
                      {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {a.cvUrl ? <a href={a.cvUrl} target="_blank" className="text-gold text-xs hover:underline">تحميل</a> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
