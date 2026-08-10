'use client';
export default function FormModal({ title, onClose, onSubmit, children, saving }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-6 py-10 overflow-y-auto">
      <div className="bg-[#141519] border border-white/10 rounded-md p-6 max-w-lg w-full">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-lg">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          {children}
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="btn-outline text-sm">إلغاء</button>
            <button type="submit" disabled={saving} className="btn-gold text-sm disabled:opacity-50">
              {saving ? 'جارٍ الحفظ...' : 'حفظ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
