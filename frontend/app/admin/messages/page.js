'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '../../../lib/api';

const STATUS_LABEL = { NEW: 'جديدة', READ: 'مقروءة', REPLIED: 'تم الرد', CLOSED: 'مغلقة' };

export default function MessagesAdminPage() {
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setRows(await adminFetch('/api/contact'));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function updateStatus(id, status) {
    await adminFetch(`/api/contact/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  }

  async function remove(id) {
    await adminFetch(`/api/contact/${id}`, { method: 'DELETE' });
    setSelected(null);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">رسائل التواصل</h1>

      {loading ? <p className="text-gray-500">جارٍ التحميل...</p> : (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-[#141519] border border-white/10 rounded-md divide-y divide-white/5">
            {rows.length === 0 && <p className="text-gray-500 text-center py-10">لا توجد رسائل.</p>}
            {rows.map((m) => (
              <button
                key={m.id}
                onClick={() => { setSelected(m); if (m.status === 'NEW') updateStatus(m.id, 'READ'); }}
                className={`w-full text-start px-4 py-3 hover:bg-white/[0.03] ${selected?.id === m.id ? 'bg-white/[0.04]' : ''}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium">{m.name}</span>
                  <span className="text-xs text-gray-500">{STATUS_LABEL[m.status]}</span>
                </div>
                <p className="text-xs text-gray-400 truncate">{m.subject || m.message}</p>
              </button>
            ))}
          </div>

          <div className="bg-[#141519] border border-white/10 rounded-md p-5">
            {!selected ? (
              <p className="text-gray-500 text-sm">اختر رسالة لعرض التفاصيل.</p>
            ) : (
              <div className="space-y-3 text-sm">
                <div><span className="text-gray-500">الاسم:</span> {selected.name}</div>
                <div><span className="text-gray-500">البريد:</span> {selected.email}</div>
                <div><span className="text-gray-500">الهاتف:</span> {selected.phone || '—'}</div>
                <div><span className="text-gray-500">الموضوع:</span> {selected.subject || '—'}</div>
                <div className="pt-2 border-t border-white/10 text-gray-300">{selected.message}</div>
                <div className="flex gap-2 pt-3">
                  <button onClick={() => updateStatus(selected.id, 'REPLIED')} className="btn-outline text-xs">تم الرد</button>
                  <button onClick={() => updateStatus(selected.id, 'CLOSED')} className="btn-outline text-xs">إغلاق</button>
                  <button onClick={() => remove(selected.id)} className="text-red-400 text-xs hover:underline ms-auto">حذف</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
