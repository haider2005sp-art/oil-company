// ============================================================
// يشغّل فحص الصيانة التنبؤية تلقائياً كل فترة زمنية محددة،
// بحيث يكتشف النظام مؤشرات العطل قبل حدوثه دون تدخل يدوي.
// ============================================================
const { runScheduledScan } = require('../ai/predictiveMaintenance.service');
const prisma = require('./prisma');

const DEFAULT_INTERVAL_MS = 15 * 60 * 1000; // كل 15 دقيقة (قابل للتعديل عبر AI_SCAN_INTERVAL_MS في .env)

function startPredictiveMaintenanceScheduler() {
  const intervalMs = Number(process.env.AI_SCAN_INTERVAL_MS) || DEFAULT_INTERVAL_MS;

  setInterval(async () => {
    try {
      const settings = await prisma.aISettings.findFirst();
      if (!settings || !settings.isEnabled) return; // لا شيء لفعله إذا لم يُفعَّل المفتاح من لوحة الإدارة

      const results = await runScheduledScan();
      const critical = results.filter((r) => r.severity === 'critical' || r.severity === 'high');
      if (critical.length > 0) {
        console.warn(`[AI Predictive Maintenance] ${critical.length} تنبيه(ات) عالي الخطورة تم اكتشافها.`);
        // TODO: هنا يمكن ربط إشعار بريد إلكتروني / SMS / Notification داخل لوحة التحكم
      }
    } catch (err) {
      console.error('[AI Predictive Maintenance] scheduler error:', err.message);
    }
  }, intervalMs);

  console.log(`[AI Predictive Maintenance] scheduler started (every ${intervalMs / 60000} min).`);
}

module.exports = { startPredictiveMaintenanceScheduler };
