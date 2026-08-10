'use client';
import { useEffect, useState } from 'react';

const SEVERITY_COLOR = {
  low: 'bg-blue-500/10 text-blue-400',
  medium: 'bg-yellow-500/10 text-yellow-400',
  high: 'bg-orange-500/10 text-orange-400',
  critical: 'bg-red-500/10 text-red-400',
};

export default function MaintenanceAlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/maintenance/alerts', { headers: { Authorization: `Bearer ${token}` } });
    setAlerts(await res.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(id, status) {
    const token = localStorage.getItem('token');
    await fetch(`/api/maintenance/alerts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">تنبيهات الصيانة التنبؤية (AI)</h1>
      <p className="text-gray-400 text-sm mb-8">أعطال محتملة اكتشفها الذكاء الاصطناعي قبل حدوثها.</p>

      {loading ? (
        <p className="text-gray-500">جارٍ التحميل...</p>
      ) : alerts.length === 0 ? (
        <p className="text-gray-500">لا توجد تنبيهات حالياً — كل المعدات ضمن الحدود الطبيعية.</p>
      ) : (
        <div className="space-y-4">
          {alerts.map((a) => (
            <div key={a.id} className="bg-charcoal-light border border-white/10 rounded-md p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold">{a.equipmentName}</h3>
                  <p className="text-xs text-gray-500">{a.facility || '—'}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${SEVERITY_COLOR[a.severity] || ''}`}>
                  {a.severity} · {a.riskScore}%
                </span>
              </div>
              <p className="text-sm text-gray-300 mb-1">{a.summaryAr}</p>
              {a.recommendationAr && (
                <p className="text-sm text-gold/80 mb-3">التوصية: {a.recommendationAr}</p>
              )}
              <div className="flex gap-2 text-xs">
                <button onClick={() => updateStatus(a.id, 'acknowledged')} className="px-3 py-1 border border-white/20 rounded hover:border-gold">
                  تم الاطلاع
                </button>
                <button onClick={() => updateStatus(a.id, 'resolved')} className="px-3 py-1 border border-white/20 rounded hover:border-gold">
                  تم الحل
                </button>
                <span className="ms-auto text-gray-500">{a.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
