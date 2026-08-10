'use client';
import { useEffect, useState } from 'react';
import DataTable from '../../../components/admin/DataTable';
import FormModal from '../../../components/admin/FormModal';
import { adminFetch } from '../../../lib/api';

const EMPTY = { nameAr: '', nameEn: '', descriptionAr: '', order: 0, isPublished: true };

export default function ServicesAdminPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setRows(await adminFetch('/api/services'));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing.id) await adminFetch(`/api/services/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
      else await adminFetch('/api/services', { method: 'POST', body: JSON.stringify(editing) });
      setEditing(null);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await adminFetch(`/api/services/${id}`, { method: 'DELETE' });
    load();
  }

  const columns = [
    { key: 'nameAr', label: 'اسم الخدمة' },
    { key: 'order', label: 'الترتيب' },
    { key: 'isPublished', label: 'الحالة', render: (r) => (r.isPublished ? 'منشورة' : 'مخفية') },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">إدارة الخدمات</h1>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-gold text-sm">+ إضافة خدمة</button>
      </div>

      {loading ? <p className="text-gray-500">جارٍ التحميل...</p> :
        <DataTable columns={columns} rows={rows} onEdit={(r) => setEditing({ ...r })} onDelete={handleDelete} />}

      {editing && (
        <FormModal title={editing.id ? 'تعديل الخدمة' : 'خدمة جديدة'} onClose={() => setEditing(null)} onSubmit={handleSubmit} saving={saving}>
          <input required placeholder="اسم الخدمة (عربي)" value={editing.nameAr}
            onChange={(e) => setEditing((f) => ({ ...f, nameAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <input placeholder="Service Name (English)" value={editing.nameEn || ''}
            onChange={(e) => setEditing((f) => ({ ...f, nameEn: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <textarea placeholder="الوصف" rows={3} value={editing.descriptionAr || ''}
            onChange={(e) => setEditing((f) => ({ ...f, descriptionAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <input type="number" placeholder="ترتيب العرض" value={editing.order}
            onChange={(e) => setEditing((f) => ({ ...f, order: Number(e.target.value) }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
        </FormModal>
      )}
    </div>
  );
}
