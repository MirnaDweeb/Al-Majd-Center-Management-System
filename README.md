# 🏫 مركز المجد التعليمي - Admin Panel

نظام إدارة تعليمي متكامل مبني بـ React + Node.js + MongoDB

---

## 📁 هيكل المشروع

```
almajd/
├── backend/          ← Node.js + Express + MongoDB
│   ├── src/
│   │   ├── config/       database.js
│   │   ├── controllers/  authController, dashboardController
│   │   ├── middleware/   auth.js, errorHandler.js
│   │   ├── models/       Admin, Student, Teacher, Subject, Session, Warning
│   │   ├── routes/       authRoutes, dashboardRoutes
│   │   └── utils/        jwt.js, response.js, seedAdmin.js
│   ├── .env
│   └── package.json
│
└── frontend/         ← React + Vite + CSS Modules
    ├── src/
    │   ├── components/
    │   │   └── layout/   AdminLayout, Sidebar, Navbar
    │   ├── pages/
    │   │   ├── Auth/     Login
    │   │   └── Dashboard/
    │   ├── services/     api.js, authService, dashboardService
    │   ├── store/        AuthContext
    │   └── styles/       globals.css
    └── package.json
```

---

## ✅ المتطلبات

| برنامج | الإصدار المطلوب |
|--------|----------------|
| Node.js | v18 أو أحدث |
| npm | v9 أو أحدث |
| MongoDB | v6 أو أحدث |

---

## ⚙️ تثبيت MongoDB على Windows

### الطريقة الأولى - MongoDB Community Server (موصى به):
1. اذهب إلى: https://www.mongodb.com/try/download/community
2. اختر **Windows** → **MSI** → Download
3. نفّذ الـ installer واختر "Install MongoDB as a Service"
4. سيبدأ MongoDB تلقائياً عند تشغيل Windows

### الطريقة الثانية - بدون تثبيت (للتجربة السريعة):
استخدم **MongoDB Atlas** المجاني:
1. اذهب إلى: https://www.mongodb.com/atlas
2. أنشئ Cluster مجاني
3. احصل على Connection String
4. ضعه في ملف `.env` بدلاً من `mongodb://localhost:27017/almajd_db`

---

## 🚀 طريقة التشغيل (خطوة بخطوة)

### الخطوة 1 - استخراج الملفات
```
فك ضغط المشروع في مكان مناسب مثل:
C:\Projects\almajd\
```

### الخطوة 2 - تشغيل Backend

افتح **Command Prompt** أو **PowerShell** في مجلد `almajd/backend`:

```cmd
cd C:\Projects\almajd\backend
```

ثبّت الحزم (مرة واحدة فقط):
```cmd
npm install
```

تأكد من ملف `.env` (موجود بالفعل):
```
MONGO_URI=mongodb://localhost:27017/almajd_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_almajd2024
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this_in_production_almajd2024
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

أنشئ الأدمن الأول (مرة واحدة فقط):
```cmd
node src/utils/seedAdmin.js
```

شغّل الـ Backend:
```cmd
npm run dev
```

✅ ستظهر الرسالة:
```
══════════════════════════════════════════
  🏫 مركز المجد التعليمي - API Server
══════════════════════════════════════════
  🚀 الخادم يعمل على المنفذ: 5000
  ✅ MongoDB متصل: localhost
══════════════════════════════════════════
```

### الخطوة 3 - تشغيل Frontend

افتح **نافذة Command Prompt جديدة** في مجلد `almajd/frontend`:

```cmd
cd C:\Projects\almajd\frontend
```

ثبّت الحزم (مرة واحدة فقط):
```cmd
npm install
```

شغّل الـ Frontend:
```cmd
npm run dev
```

✅ ستظهر:
```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:3000/
```

### الخطوة 4 - فتح التطبيق

افتح المتصفح وادخل:
```
http://localhost:3000
```

---

## 🔑 بيانات الدخول الافتراضية

| الحقل | القيمة |
|-------|--------|
| البريد الإلكتروني | admin@almajd.com |
| كلمة المرور | Admin@123456 |

---

## 🔗 API Endpoints

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| POST | /api/auth/login | تسجيل الدخول |
| POST | /api/auth/logout | تسجيل الخروج |
| POST | /api/auth/refresh | تجديد التوكن |
| GET | /api/auth/me | بيانات الأدمن الحالي |
| GET | /api/dashboard/stats | إحصائيات الداشبورد |
| GET | /api/health | التحقق من حالة الـ API |

---

## 🛡️ الأمان المطبق

- ✅ JWT Access Token (15 دقيقة) + Refresh Token (7 أيام)
- ✅ bcrypt لتشفير كلمات المرور
- ✅ Helmet لحماية HTTP headers
- ✅ Rate Limiting (100 طلب/15 دقيقة، 10 محاولات تسجيل دخول/15 دقيقة)
- ✅ XSS Protection
- ✅ MongoDB Sanitization (NoSQL Injection)
- ✅ CORS Configuration
- ✅ Cookie HTTPOnly + Secure
- ✅ قفل الحساب بعد 5 محاولات فاشلة (30 دقيقة)

---

## 📦 المراحل القادمة

| المرحلة | المحتوى |
|---------|---------|
| المرحلة 2 | صفحة الطلاب كاملة (CRUD + فلاتر + بحث) |
| المرحلة 3 | صفحة المدرسين + تفاصيل المدرس |
| المرحلة 4 | نظام المدفوعات المزدوج (سنتر + مدرس) |
| المرحلة 5 | الجدول الدراسي + الحضور والغياب |
| المرحلة 6 | نظام الإنذارات التلقائية |
| المرحلة 7 | تصدير PDF للتقارير |

---

## 🔧 أوامر مفيدة

```cmd
# فحص API
curl http://localhost:5000/api/health

# إعادة إنشاء الأدمن (إذا نسيت البيانات)
cd backend
node src/utils/seedAdmin.js

# تشغيل في production
npm start
```

---

## ❓ حل المشاكل الشائعة

**MongoDB لا يتصل:**
- تأكد أن MongoDB Service يعمل
- افتح Windows Services → ابحث عن MongoDB → Start

**Port 5000 مستخدم:**
- غيّر `PORT=5000` في `.env` إلى `PORT=5001`

**Port 3000 مستخدم:**
- غيّر في `vite.config.js` → `server: { port: 3001 }`

---

*مركز المجد التعليمي © 2024*
