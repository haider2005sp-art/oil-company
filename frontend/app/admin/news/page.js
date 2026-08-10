'use client';
import { useEffect, useState } from 'react';
import DataTable from '../../../components/admin/DataTable';
import FormModal from '../../../components/admin/FormModal';
import { adminFetch } from '../../../lib/api';

const EMPTY = { titleAr: '', titleEn: '', descriptionAr: '', contentAr: '', isPublished: false };

export default function NewsAdminPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setRows(await adminFetch('/api/news'));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing.id) await adminFetch(`/api/news/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
      else await adminFetch('/api/news', { method: 'POST', body: JSON.stringify(editing) });
      setEditing(null);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await adminFetch(`/api/news/${id}`, { method: 'DELETE' });
    load();
  }

  const columns = [
    { key: 'titleAr', label: 'العنوان' },
    { key: 'createdAt', label: 'تاريخ الإنشاء', render: (r) => new Date(r.createdAt).toLocaleDateString('ar') },
    { key: 'isPublished', label: 'الحالة', render: (r) => (r.isPublished ? 'منشور' : 'مسودة') },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">إدارة الأخبار</h1>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-gold text-sm">+ إضافة خبر</button>
      </div>

      {loading ? <p className="text-gray-500">جارٍ التحميل...</p> :
        <DataTable columns={columns} rows={rows} onEdit={(r) => setEditing({ ...r })} onDelete={handleDelete} />}

      {editing && (
        <FormModal title={editing.id ? 'تعديل الخبر' : 'خبر جديد'} onClose={() => setEditing(null)} onSubmit={handleSubmit} saving={saving}>
          <input required placeholder="العنوان (عربي)" value={editing.titleAr}
            onChange={(e) => setEditing((f) => ({ ...f, titleAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <textarea placeholder="وصف مختصر" rows={2} value={editing.descriptionAr || ''}
            onChange={(e) => setEditing((f) => ({ ...f, descriptionAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <textarea placeholder="المحتوى الكامل" rows={5} value={editing.contentAr || ''}
            onChange={(e) => setEditing((f) => ({ ...f, contentAr: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={editing.isPublished}
              onChange={(e) => setEditing((f) => ({ ...f, isPublished: e.target.checked }))}
              className="accent-gold" />
            نشر الخبر الآن
          </label>
        </FormModal>
      )}
    </div>
  );
}
