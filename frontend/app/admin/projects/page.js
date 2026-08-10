'use client';
import { useEffect, useState } from 'react';
import DataTable from '../../../components/admin/DataTable';
import FormModal from '../../../components/admin/FormModal';
import { adminFetch } from '../../../lib/api';

const EMPTY = { nameAr: '', nameEn: '', location: '', country: '', category: '', status: 'PLANNING', completionPct: 0 };

export default function ProjectsAdminPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = مغلق, {} = جديد, {...} = تعديل
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setRows(await adminFetch('/api/projects'));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing.id) {
        await adminFetch(`/api/projects/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
      } else {
        await adminFetch('/api/projects', { method: 'POST', body: JSON.stringify(editing) });
      }
      setEditing(null);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await adminFetch(`/api/projects/${id}`, { method: 'DELETE' });
    load();
  }

  async function togglePublish(row) {
    await adminFetch(`/api/projects/${row.id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished: !row.isPublished }),
    });
    load();
  }

  const columns = [
    { key: 'nameAr', label: 'اسم المشروع' },
    { key: 'location', label: 'الموقع' },
    { key: 'status', label: 'الحالة' },
    { key: 'completionPct', label: 'نسبة الإنجاز', render: (r) => `${r.completionPct}%` },
    {
      key: 'isPublished', label: 'النشر',
      render: (r) => (
        <button
          onClick={() => togglePublish(r)}
          className={`text-xs px-2 py-1 rounded ${r.isPublished ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}`}
        >
          {r.isPublished ? 'منشور' : 'مخفي'}
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">إدارة المشاريع</h1>
          <p className="text-gray-400 text-sm">{rows.length} مشروع</p>
        </div>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-gold text-sm">+ إضافة مشروع</button>
      </div>

      {loading ? (
        <p className="text-gray-500">جارٍ التحميل...</p>
      ) : (
        <DataTable columns={columns} rows={rows} onEdit={(r) => setEditing({ ...r })} onDelete={handleDelete} />
      )}

      {editing && (
        <FormModal
          title={editing.id ? 'تعديل المشروع' : 'مشروع جديد'}
          onClose={() => setEditing(null)}
          onSubmit={handleSubmit}
          saving={saving}
        >
          <input required placeholder="اسم المشروع (عربي)" value={editing.nameAr}
            onChange={(e) => setEditing((f) => ({ ...f, nameAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <input placeholder="Project Name (English)" value={editing.nameEn || ''}
            onChange={(e) => setEditing((f) => ({ ...f, nameEn: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="الموقع" value={editing.location || ''}
              onChange={(e) => setEditing((f) => ({ ...f, location: e.target.value }))}
              className="bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            <input placeholder="الدولة" value={editing.country || ''}
              onChange={(e) => setEditing((f) => ({ ...f, country: e.target.value }))}
              className="bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select value={editing.status} onChange={(e) => setEditing((f) => ({ ...f, status: e.target.value }))}
              className="bg-black/40 border border-white/10 rounded px-4 py-2.5">
              <option value="PLANNING">التخطيط</option>
              <option value="UNDER_DEVELOPMENT">قيد التطوير</option>
              <option value="ACTIVE">نشط</option>
              <option value="COMPLETED">مكتمل</option>
              <option value="SUSPENDED">متوقف</option>
            </select>
            <input type="number" min="0" max="100" placeholder="نسبة الإنجاز %" value={editing.completionPct}
              onChange={(e) => setEditing((f) => ({ ...f, completionPct: Number(e.target.value) }))}
              className="bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          </div>
          <textarea placeholder="وصف مختصر" rows={3} value={editing.descriptionAr || ''}
            onChange={(e) => setEditing((f) => ({ ...f, descriptionAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
        </FormModal>
      )}
    </div>
  );
}
