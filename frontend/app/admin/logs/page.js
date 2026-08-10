'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '../../../lib/api';

export default function LogsAdminPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/api/admin/logs').then(setRows).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">سجل النشاطات</h1>
      {loading ? <p className="text-gray-500">جارٍ التحميل...</p> : (
        <div className="bg-[#141519] border border-white/10 rounded-md divide-y divide-white/5">
          {rows.length === 0 && <p className="text-gray-500 text-center py-10">لا توجد سجلات.</p>}
          {rows.map((log) => (
            <div key={log.id} className="px-4 py-3 flex items-center justify-between text-sm">
              <div>
                <span className="text-gray-300">{log.user?.fullName || 'مستخدم غير معروف'}</span>
                <span className="text-gray-500"> — {log.action}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span className={log.result === 'success' ? 'text-green-400' : 'text-red-400'}>{log.result}</span>
                <span>{new Date(log.createdAt).toLocaleString('ar')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
