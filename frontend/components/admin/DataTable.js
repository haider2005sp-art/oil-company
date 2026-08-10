'use client';
import { useState } from 'react';

// جدول إداري عام: أعمدة قابلة للتخصيص + إجراءات تعديل/حذف + تأكيد قبل الحذف
export default function DataTable({ columns, rows, onEdit, onDelete, emptyText = 'لا توجد بيانات.' }) {
  const [confirmId, setConfirmId] = useState(null);

  return (
    <div className="bg-[#141519] border border-white/10 rounded-md overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10 text-gray-400 text-xs">
            {columns.map((c) => (
              <th key={c.key} className="text-start px-4 py-3 font-medium">{c.label}</th>
            ))}
            {(onEdit || onDelete) && <th className="px-4 py-3"></th>}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + 1} className="text-center text-gray-500 py-10">{emptyText}</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3 text-gray-300">
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
                {(onEdit || onDelete) && (
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    {onEdit && (
                      <button onClick={() => onEdit(row)} className="text-gold hover:underline text-xs me-3">
                        تعديل
                      </button>
                    )}
                    {onDelete && (
                      <button onClick={() => setConfirmId(row.id)} className="text-red-400 hover:underline text-xs">
                        حذف
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {confirmId && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-6">
          <div className="bg-[#141519] border border-white/10 rounded-md p-6 max-w-sm w-full">
            <h3 className="font-semibold mb-2">تأكيد الحذف</h3>
            <p className="text-sm text-gray-400 mb-6">هل أنت متأكد من حذف هذا العنصر؟ لا يمكن التراجع عن هذا الإجراء.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmId(null)} className="btn-outline text-sm">إلغاء</button>
              <button
                onClick={() => { onDelete(confirmId); setConfirmId(null); }}
                className="bg-red-500/20 text-red-400 px-4 py-2 rounded text-sm hover:bg-red-500/30"
              >
                حذف نهائياً
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
