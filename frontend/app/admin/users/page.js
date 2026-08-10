'use client';
import { useEffect, useState } from 'react';
import DataTable from '../../../components/admin/DataTable';
import FormModal from '../../../components/admin/FormModal';
import { adminFetch } from '../../../lib/api';

const ROLE_LABEL = {
  super_admin: 'Super Admin', admin: 'Admin', content_manager: 'Content Manager',
  project_manager: 'Project Manager', hr_manager: 'HR Manager', editor: 'Editor',
};
const EMPTY = { fullName: '', email: '', password: '', roleNames: ['editor'] };

export default function UsersAdminPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setRows(await adminFetch('/api/admin/users'));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch('/api/admin/users', { method: 'POST', body: JSON.stringify(editing) });
      setEditing(null);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(row) {
    await adminFetch(`/api/admin/users/${row.id}`, { method: 'PUT', body: JSON.stringify({ isActive: !row.isActive }) });
    load();
  }

  async function handleDelete(id) {
    await adminFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    load();
  }

  const columns = [
    { key: 'fullName', label: 'الاسم' },
    { key: 'email', label: 'البريد الإلكتروني' },
    { key: 'roles', label: 'الأدوار', render: (r) => r.roles.map((x) => ROLE_LABEL[x] || x).join('، ') },
    {
      key: 'isActive', label: 'الحالة',
      render: (r) => (
        <button
          onClick={() => toggleActive(r)}
          className={`text-xs px-2 py-1 rounded ${r.isActive ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}`}
        >
          {r.isActive ? 'مفعّل' : 'معطّل'}
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">المستخدمون والصلاحيات</h1>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-gold text-sm">+ إضافة مستخدم</button>
      </div>

      {loading ? <p className="text-gray-500">جارٍ التحميل...</p> :
        <DataTable columns={columns} rows={rows} onDelete={handleDelete} />}

      {editing && (
        <FormModal title="مستخدم جديد" onClose={() => setEditing(null)} onSubmit={handleSubmit} saving={saving}>
          <input required placeholder="الاسم الكامل" value={editing.fullName}
            onChange={(e) => setEditing((f) => ({ ...f, fullName: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <input required type="email" placeholder="البريد الإلكتروني" value={editing.email}
            onChange={(e) => setEditing((f) => ({ ...f, email: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <input required type="password" placeholder="كلمة المرور المؤقتة" value={editing.password}
            onChange={(e) => setEditing((f) => ({ ...f, password: e.target.value }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5" />
          <select value={editing.roleNames[0]} onChange={(e) => setEditing((f) => ({ ...f, roleNames: [e.target.value] }))}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5">
            {Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </FormModal>
      )}
    </div>
  );
}
