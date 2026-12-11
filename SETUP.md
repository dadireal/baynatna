# بيناتنا — الإعداد والنشر
## 1. Firebase
1. أنشئ مشروعاً على console.firebase.google.com ← Build ← Firestore Database ← Create (Native mode).
2. Rules ← الصق محتوى `firestore.rules` ← Publish (يمنع أي كتابة أو قراءة مباشرة من المتصفح).
3. Project settings ← Service accounts ← Generate new private key، ثم خذ من ملف JSON القيم: project_id و client_email و private_key.
## 2. Vercel
1. ارفع المجلد إلى GitHub ثم Import في vercel.com (Framework: Vite)، أو نفّذ `npx vercel`.
2. Settings ← Environment Variables: `FIREBASE_PROJECT_ID` و `FIREBASE_CLIENT_EMAIL` و `FIREBASE_PRIVATE_KEY` (الصق المفتاح كما هو بما فيه \n).
3. نفّذ `npx vercel --prod` وستحصل على الرابط العام.
## 3. اختبار بعد النشر
أنشئ تحدياً ← انسخ رابط التحدي وافتحه من هاتف آخر ← أكمل الأسئلة ← افتح رابط الإدارة (#) وتأكد من ظهور النتيجة ← جرّب الحذف.
## تشغيل محلي
`npm i` ثم انسخ `.env.example` إلى `.env` ثم `npx vercel dev`. (للمعاينة بدون Firebase: `VITE_DEMO=1 npm run dev`.)
