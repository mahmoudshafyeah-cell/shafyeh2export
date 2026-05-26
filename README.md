<div align="center">
  <img src="media/icon.svg" width="120" alt="Shafyeh2Export Logo">
  <h1>📦 Shafyeh2Export</h1>
  <p><strong>أداة شاملة لتصدير ونسخ ملفات مشروعك بصيغ متعددة داخل VS Code</strong></p>
  <p>
    <a href="https://marketplace.visualstudio.com/items?itemName=shafyeh.shafyeh2export" target="_blank">
      <img src="https://img.shields.io/visual-studio-marketplace/v/shafyeh.shafyeh2export?style=for-the-badge&logo=visual-studio-code&label=VS%20Code&color=007ACC" alt="VS Code Marketplace">
    </a>
    <a href="https://github.com/mahmoudshafyeh/shafyeh2export" target="_blank">
      <img src="https://img.shields.io/github/stars/mahmoudshafyeh/shafyeh2export?style=for-the-badge&logo=github&color=ffb703" alt="GitHub stars">
    </a>
  </p>
</div>

---

## ✨ الميزات

- **تصدير بصيغ متعددة** – TXT، Markdown، ZIP.
- **نسخ إلى الحافظة** – كنص عادي أو HTML.
- **حساب MD5** – لأي ملف من قائمة السياق.
- **شجرة ملفات تفاعلية** – اختيار ملفات/مجلدات بواسطة مربعات الاختيار.
- **احترام قواعد الاستثناء** – يدعم `.gitignore`، إعدادات مخصصة، وملف `.shafyehignore`.
- **واجهة خفيفة** – أزرار مختصرة `exp txt` و `exp md` و `exp zip` أعلى الشجرة.

---

## 🚀 طريقة الاستخدام

1. افتح أي مشروع في VS Code.
2. اختر أيقونة **Shafyeh2Export** من الشريط الجانبي الأيسر.
3. حدد الملفات أو المجلدات التي تريد تصديرها (✔️).
4. استخدم الأزرار العلوية أو أوامر `Ctrl+Shift+P`:
   - `exp txt` – تصدير كنص عادي.
   - `exp md` – تصدير كملف Markdown مع تلوين الكود.
   - `exp zip` – ضغط الملفات المحددة.
   - `copy txt` – نسخ المحتوى النصي إلى الحافظة.
   - `copy html` – نسخ كـ HTML.
   - `md5` – حساب قيمة تجزئة لملف (من قائمة السياق).

> 💡 **نصيحة:** اختر مجلداً لتحديد جميع ملفاته بشكل تلقائي.

---

## ⚙️ الإعدادات

يمكنك تخصيص الإعدادات من `File > Preferences > Settings` والبحث عن `Shafyeh2Export`:

| الإعداد | الوصف |
|---------|-------|
| `excludePatterns` | أنماط الاستبعاد الإضافية (glob patterns). |
| `useGitignore` | تفعيل احترام ملف `.gitignore`. |
| `customIgnoreFile` | اسم ملف الاستثناء المخصص (مثل `.shafyehignore`). |

---

## 📝 مثال لملف `.shafyehignore`
