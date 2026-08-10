// ============================================================
// Predictive Maintenance AI Service
// يقرأ آخر قراءات معدة تشغيلية (حرارة/ضغط/اهتزاز/تدفق...) ويرسلها
// إلى نموذج الذكاء الاصطناعي (Claude عبر Anthropic API) لتحليلها
// وإعطاء درجة خطورة (risk score) وتنبيه مبكر قبل وقوع العطل.
//
// مفتاح الـ API يُقرأ من قاعدة البيانات (AISettings) بعد فك تشفيره،
// ولا يُرسل أو يُخزَّن أبداً في الـ Frontend.
// ============================================================

const prisma = require('../utils/prisma');
const { decrypt } = require('../utils/encryption');

async function getActiveAIConfig() {
  const settings = await prisma.aISettings.findFirst();
  if (!settings || !settings.isEnabled) return null;
  const apiKey = decrypt(settings.apiKeyEncrypted);
  return { apiKey, model: settings.model, threshold: settings.alertThreshold };
}

// readings: array of recent EquipmentReading rows for one equipment unit
function buildPrompt(equipmentName, facility, readings) {
  const dataLines = readings
    .map(
      (r) =>
        `- ${r.recordedAt.toISOString()} | temp=${r.temperature ?? 'n/a'}°C | pressure=${
          r.pressure ?? 'n/a'
        } | vibration=${r.vibration ?? 'n/a'} | flow=${r.flowRate ?? 'n/a'}`
    )
    .join('\n');

  return `You are an industrial reliability engineer AI for an oil & gas company.
Analyze the following recent sensor readings for equipment "${equipmentName}" at facility "${facility || 'N/A'}"
and detect early warning signs of a potential failure (e.g. overheating trend, pressure drift, abnormal vibration).

Readings (most recent last):
${dataLines}

Respond ONLY with a JSON object, no markdown, no preamble, in this exact shape:
{
  "riskScore": <integer 0-100, 0=no risk, 100=imminent failure>,
  "severity": "<low|medium|high|critical>",
  "summaryAr": "<short summary in Arabic, 1-2 sentences>",
  "summaryEn": "<short summary in English, 1-2 sentences>",
  "recommendationAr": "<recommended action in Arabic>",
  "recommendationEn": "<recommended action in English>"
}`;
}

async function analyzeEquipment(equipmentId) {
  const config = await getActiveAIConfig();
  if (!config) {
    throw new Error('AI predictive maintenance is not configured or is disabled. Set it up in Admin > Settings > AI Integration.');
  }

  const readings = await prisma.equipmentReading.findMany({
    where: { equipmentId },
    orderBy: { recordedAt: 'desc' },
    take: 50,
  });
  if (readings.length === 0) throw new Error('No readings found for this equipment.');

  const ordered = readings.slice().reverse();
  const prompt = buildPrompt(readings[0].equipmentName, readings[0].facility, ordered);

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.model,
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI provider error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const text = data.content.map((b) => b.text || '').join('\n');
  const clean = text.replace(/```json|```/g, '').trim();

  let result;
  try {
    result = JSON.parse(clean);
  } catch {
    throw new Error('Failed to parse AI response as JSON.');
  }

  // Persist the alert so it shows up in the admin dashboard
  const alert = await prisma.maintenanceAlert.create({
    data: {
      equipmentId,
      equipmentName: readings[0].equipmentName,
      facility: readings[0].facility,
      riskScore: result.riskScore,
      severity: result.severity,
      summaryAr: result.summaryAr,
      summaryEn: result.summaryEn,
      recommendationAr: result.recommendationAr,
      recommendationEn: result.recommendationEn,
      status: result.riskScore >= config.threshold ? 'open' : 'resolved',
    },
  });

  return alert;
}

// Runs analysis across every equipmentId that has readings in the last 24h.
// Intended to be called from a scheduled job (see src/utils/scheduler.js)
async function runScheduledScan() {
  const distinctEquipment = await prisma.equipmentReading.findMany({
    distinct: ['equipmentId'],
    select: { equipmentId: true },
  });
  const results = [];
  for (const { equipmentId } of distinctEquipment) {
    try {
      results.push(await analyzeEquipment(equipmentId));
    } catch (err) {
      results.push({ equipmentId, error: err.message });
    }
  }
  return results;
}

module.exports = { analyzeEquipment, runScheduledScan };
