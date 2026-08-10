# [COMPANY NAME] — Oil & Gas Corporate Website

## هيكل المشروع

```
oil-company/
├── frontend/          # Next.js 14 — الموقع العام + لوحة الإدارة (React)
│   ├── app/
│   │   ├── page.js             # الصفحة الرئيسية
│   │   └── admin/
│   │       ├── settings/ai/    # صفحة إضافة مفتاح الذكاء الاصطناعي
│   │       └── maintenance/    # صفحة تنبيهات الصيانة التنبؤية
│   ├── components/
│   └── locales/       # ar.json / en.json
├── backend/           # Node.js + Express + Prisma
│   ├── prisma/
│   │   ├── schema.prisma       # كل جداول قاعدة البيانات
│   │   └── seed.js             # أدوار + صلاحيات + مستخدم تجريبي
│   └── src/
│       ├── server.js
│       ├── routes/
│       ├── middleware/         # auth + RBAC حقيقي
│       ├── ai/                 # خدمة الصيانة التنبؤية بالذكاء الاصطناعي
│       └── utils/              # تشفير، scheduler، prisma client
└── docs/
```

## 1. المتطلبات الأساسية

- Node.js 18+ 
- PostgreSQL 14+ (يمكن استخدام أي مزود سحابي مثل Supabase/Neon/RDS)

## 2. تشغيل الـ Backend

```bash
cd backend
npm install
cp .env.example .env
# افتح .env واملأ: DATABASE_URL, JWT_SECRET
# ولّد APP_SECRET_KEY بالأمر:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# الصق الناتج في APP_SECRET_KEY داخل .env

npx prisma migrate dev --name init   # ينشئ كل الجداول في قاعدة البيانات
npm run seed                          # يُنشئ الأدوار، الصلاحيات، ومستخدم Super Admin تجريبي

npm run dev     # يشغّل السيرفر على http://localhost:4000
```

## 3. تشغيل الـ Frontend

```bash
cd frontend
npm install
npm run dev     # يشغّل الموقع على http://localhost:3000
```

## 4. بيانات دخول Admin تجريبية (للتطوير فقط)

```
Email:    admin@example.com
Password: ChangeMe!2026
```

⚠️ **مهم:** غيّر كلمة المرور هذه فوراً قبل أي نشر Production، ولا تستخدمها أبداً على بيئة حقيقية.

## 5. إضافة مفتاح الذكاء الاصطناعي (الصيانة التنبؤية)

1. سجّل دخولك كـ Super Admin.
2. اذهب إلى: **Admin → Settings → AI Integration** (`/admin/settings/ai`)
3. أدخل مفتاح Anthropic API الخاص بك.
4. اختر النموذج، وحد التنبيه (Risk Score)، وفعّل الفحص الدوري.
5. اضغط "حفظ وتفعيل".

من هذه اللحظة:
- يمكنك إرسال قراءات تشغيلية من المعدات عبر: `POST /api/maintenance/readings`
- النظام يحلّلها تلقائياً كل 15 دقيقة (قابل للتعديل عبر `AI_SCAN_INTERVAL_MS`)
- أي تنبيه عالي الخطورة يظهر في: **Admin → Maintenance Alerts** (`/admin/maintenance`)
- يمكنك أيضاً تشغيل تحليل فوري: `POST /api/maintenance/analyze/:equipmentId`

**ملاحظة أمنية:** المفتاح يُخزَّن مشفّراً (AES-256-GCM) في قاعدة البيانات فقط، ولا يظهر أبداً في كود الـ Frontend أو في أي استجابة API بعد الحفظ الأول (تُعرض نسخة مموّهة فقط).

## 6. النشر على Production

- **Backend:** انشره على أي منصة تدعم Node.js (Railway, Render, AWS, VPS...). استخدم `npm run prisma:deploy` بدلاً من `migrate dev`.
- **Frontend:** انشره على Vercel أو أي استضافة تدعم Next.js.
- تأكد من:
  - `NODE_ENV=production`
  - تدوير `JWT_SECRET` و`APP_SECRET_KEY` بقيم جديدة وقوية.
  - تفعيل HTTPS فقط.
  - حذف/تعطيل المستخدم التجريبي admin@example.com فوراً.

## 7. ما تم إنجازه حتى الآن

- [x] هيكل المشروع الكامل (Frontend + Backend + Database)
- [x] Database Schema شامل (Prisma) لكل الكيانات المطلوبة
- [x] نظام Auth (JWT + bcrypt) وRBAC حقيقي في الـ Backend (يُفرض في الـ API نفسه)
- [x] صفحة تسجيل الدخول للوحة الإدارة (`/admin/login`) + Auth Guard يمنع الوصول بدون جلسة صالحة
- [x] الموقع العام بالكامل: Home, About, Projects (بحث/فلترة), Project Details, Careers, Job Details + تقديم, Contact Us
- [x] لوحة تحكم Admin كاملة الوظائف (وليست واجهة فقط):
  - Dashboard Overview بالإحصائيات الحية
  - إدارة المشاريع (إضافة/تعديل/حذف/نشر) مع نسبة الإنجاز والحالة
  - إدارة الخدمات (إضافة/تعديل/حذف/ترتيب)
  - إدارة الأخبار (إضافة/تعديل/حذف/نشر أو حفظ كمسودة)
  - إدارة الوظائف (إضافة/تعديل/حذف)
  - إدارة طلبات التوظيف (فلترة حسب الحالة، تغيير الحالة، تحميل CV)
  - إدارة رسائل التواصل (عرض تفصيلي، تغيير الحالة، حذف)
  - إدارة المستخدمين والأدوار (إضافة مستخدم بدور محدد، تفعيل/تعطيل، حذف بحماية Super Admin)
  - سجل النشاطات (Activity Logs)
  - تكامل الذكاء الاصطناعي للصيانة التنبؤية + تنبيهات الأعطال
- [x] كل Routes الـ Backend: Auth, Company, Statistics, Locations, Leadership, Services, Projects, News, Jobs, Applications, Contact, Media, Users/Roles/Permissions, Logs, Settings/SEO, Overview
- [x] رفع الملفات المحمي (Multer)، تشفير الأسرار (AES-256-GCM)، Rate Limiting، Helmet، CORS، bcrypt

## 8. الخطوات القادمة (اختيارية)

- [ ] i18n Routing كامل (تبديل فعلي بين /ar و /en)
- [ ] Charts فعلية في الـ Dashboard
- [ ] صفحات Operations, Technology, Sustainability, News التفصيلية على الموقع العام
- [ ] SEO الديناميكي لكل صفحة + sitemap.xml + robots.txt
- [ ] Testing (وحدات + تكامل)
