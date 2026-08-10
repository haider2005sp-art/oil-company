'use client';
import { useEffect, useState } from 'react';
import DataTable from '../../../../components/admin/DataTable';
import FormModal from '../../../../components/admin/FormModal';
import { adminFetch } from '../../../../lib/api';

const EMPTY = { titleAr: '', department: '', location: '', employmentType: 'FULL_TIME', descriptionAr: '', requirementsAr: '', isPublished: true };

export default function JobsAdminPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setRows(await adminFetch('/api/jobs'));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing.id) await adminFetch(`/api/jobs/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
      else await adminFetch('/api/jobs', { method: 'POST', body: JSON.stringify(editing) });
      setEditing(null);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await adminFetch(`/api/jobs/${id}`, { method: 'DELETE' });
    load();
  }

  const columns = [
    { key: 'titleAr', label: 'المسمى الوظيفي' },
    { key: 'department', label: 'القسم' },
    { key: 'location', label: 'الموقع' },
    { key: 'isPublished', label: 'الحالة', render: (r) => (r.isPublished ? 'مفتوحة' : 'مغلقة') },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">إدارة الوظائف</h1>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-gold text-sm">+ إضافة وظيفة</button>
      </div>

      {loading ? <p className="text-gray-500">جارٍ التحميل...</p> :
        <DataTable columns={columns} rows={rows} onEdit={(r) => setEditing({ ...r })} onDelete={handleDelete} />}

      {editing && (
        <FormModal title={editing.id ? 'تعديل الوظيفة' : 'وظيفة جديدة'} onClose={() => setEditing(null)} onSubmit={handleSubmit} saving={saving}>
          <input required placeholder="المسمى الوظيفي" value={editing.titleAr}
            onChange={(e) => setEditing((f) => ({ ...f, titleAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="القسم" value={editing.department || ''}
              onChange={(e) => setEditing((f) => ({ ...f, department: e.target.value }))}
              className="bg-black/40 border border-white/10 rounded px-4 py-2.5" />
            <input placeholder="الموقع" value={editing.location || ''}
              onChange={(e) => setEditing((f) => ({ ...f, location: e.target.value }))}
              className="bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          </div>
          <select value={editing.employmentType} onChange={(e) => setEditing((f) => ({ ...f, employmentType: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5">
            <option value="FULL_TIME">دوام كامل</option>
            <option value="PART_TIME">دوام جزئي</option>
            <option value="CONTRACT">عقد</option>
            <option value="INTERNSHIP">تدريب</option>
          </select>
          <textarea placeholder="الوصف الوظيفي" rows={3} value={editing.descriptionAr || ''}
            onChange={(e) => setEditing((f) => ({ ...f, descriptionAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <textarea placeholder="المتطلبات" rows={3} value={editing.requirementsAr || ''}
            onChange={(e) => setEditing((f) => ({ ...f, requirementsAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
        </FormModal>
      )}
    </div>
  );
}
