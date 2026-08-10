'use client';
import { useEffect, useState } from 'react';

// هذه الصفحة تظهر داخل: Admin Dashboard > Settings > AI Integration
// المفتاح يُرسل مرة واحدة إلى الـ Backend حيث يُشفَّر ويُخزَّن، ولا يُعاد عرضه
// كنص صريح أبداً — فقط نسخة مموّهة (Masked) تؤكد أنه تم الحفظ.

export default function AISettingsPage() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('claude-sonnet-4-6');
  const [threshold, setThreshold] = useState(70);
  const [isEnabled, setIsEnabled] = useState(true);
  const [status, setStatus] = useState(null); // { type: 'success'|'error', message }
  const [maskedKey, setMaskedKey] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // يجلب حالة الإعداد الحالية (بدون المفتاح الحقيقي أبداً)
    const token = localStorage.getItem('token');
    fetch('/api/admin/ai-settings', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => {
        if (data.configured) {
          setModel(data.model);
          setThreshold(data.alertThreshold);
          setIsEnabled(data.isEnabled);
        }
      })
      .catch(() => {});
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/ai-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ apiKey, model, isEnabled, alertThreshold: Number(threshold) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل الحفظ');
      setMaskedKey(data.apiKeyMasked);
      setApiKey('');
      setStatus({ type: 'success', message: 'تم حفظ مفتاح الذكاء الاصطناعي وتفعيل الصيانة التنبؤية بنجاح.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-1">تكامل الذكاء الاصطناعي</h1>
      <p className="text-gray-400 text-sm mb-8">
        فعّل ميزة الصيانة التنبؤية بالذكاء الاصطناعي لاكتشاف الأعطال في المعدات قبل حدوثها.
      </p>

      <form onSubmit={handleSave} className="space-y-6 bg-charcoal-light border border-white/10 rounded-md p-6">
        <div>
          <label className="block text-sm font-medium mb-2">مفتاح Anthropic API</label>
          <input
            type="password"
            required
            placeholder={maskedKey ? maskedKey : 'sk-ant-...'}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5 outline-none focus:border-gold"
          />
          <p className="text-xs text-gray-500 mt-1">
            يُخزَّن هذا المفتاح مشفّراً في قاعدة البيانات فقط، ولا يظهر أبداً في كود الموقع العام.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">النموذج (Model)</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-2.5 outline-none focus:border-gold"
          >
            <option value="claude-sonnet-4-6">Claude Sonnet 4.6 (موصى به)</option>
            <option value="claude-opus-4-8">Claude Opus 4.8 (تحليل أعمق)</option>
            <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5 (أسرع وأقل تكلفة)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            حد التنبيه (Risk Score): {threshold}
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            className="w-full accent-gold"
          />
          <p className="text-xs text-gray-500 mt-1">
            عند تجاوز درجة الخطورة هذه، يُنشأ تنبيه صيانة تلقائي في لوحة التحكم.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="isEnabled"
            checked={isEnabled}
            onChange={(e) => setIsEnabled(e.target.checked)}
            className="w-4 h-4 accent-gold"
          />
          <label htmlFor="isEnabled" className="text-sm">
            تفعيل الفحص الدوري التلقائي (كل 15 دقيقة)
          </label>
        </div>

        {status && (
          <div
            className={`text-sm rounded px-4 py-3 ${
              status.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
            }`}
          >
            {status.message}
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-gold disabled:opacity-50">
          {saving ? 'جارٍ الحفظ...' : 'حفظ وتفعيل'}
        </button>
      </form>
    </div>
  );
}
