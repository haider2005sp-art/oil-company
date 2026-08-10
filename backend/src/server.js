require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth.routes');
const aiSettingsRoutes = require('./routes/aiSettings.routes');
const maintenanceRoutes = require('./routes/maintenance.routes');
const companyRoutes = require('./routes/company.routes');
const servicesRoutes = require('./routes/services.routes');
const projectsRoutes = require('./routes/projects.routes');
const newsRoutes = require('./routes/news.routes');
const jobsRoutes = require('./routes/jobs.routes');
const applicationsRoutes = require('./routes/applications.routes');
const contactRoutes = require('./routes/contact.routes');
const mediaRoutes = require('./routes/media.routes');
const usersRoutes = require('./routes/users.routes');
const logsRoutes = require('./routes/logs.routes');
const settingsRoutes = require('./routes/settings.routes');
const overviewRoutes = require('./routes/overview.routes');

const { startPredictiveMaintenanceScheduler } = require('./utils/scheduler');

const app = express();

// ---------- الأمان الأساسي ----------
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '2mb' })); // يحمي أيضاً من payloads ضخمة
app.use(cookieParser());

// Rate limiting عام لمنع هجمات Brute-force / DoS بسيطة
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Rate limiting أشد صرامة على تسجيل الدخول تحديداً
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
app.use('/api/auth/login', loginLimiter);

// ---------- Routes ----------
app.use('/api/auth', authRoutes);
app.use('/api/admin/ai-settings', aiSettingsRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin/media', mediaRoutes);
app.use('/api/admin', usersRoutes); // /api/admin/users, /api/admin/roles, /api/admin/permissions
app.use('/api/admin/logs', logsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/admin', overviewRoutes); // /api/admin/overview

// الملفات المرفوعة (صور/PDF) تُخدم بشكل ثابت من هنا
app.use('/uploads', express.static(process.env.UPLOAD_DIR || 'uploads'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ---------- معالج الأخطاء العام ----------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
  startPredictiveMaintenanceScheduler();
});
