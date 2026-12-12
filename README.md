# KOSAY STUDIO — الموقع الرسمي

**Games · Apps · Digital Experiences** — ألعاب · تطبيقات · تجارب رقمية

الموقع الرسمي متاع الاستوديو: HTML + CSS + JavaScript، بلا مكتبات وبلا build، بالعربي والإنجليزي، ويتنشر على Vercel أوتوماتيكيًا من GitHub.

## التشغيل محليًا

```bash
npm run dev     # http://localhost:5200
npm test        # يثبّت البيانات والنصوص والروابط
```

## زيادة مشروع جديد (لعبة، تطبيق، موقع)

كل المشاريع في ملف واحد: **`data/projects.json`**. الموقع يتبنى منو وحدو، وما يلزمك تبدّل حتى سطر كود.

1. حطّ صورة الغلاف (1280×720، ‎.webp مفضّل) في `assets/projects/<id>/cover.webp`.
2. زيد عنصر في `projects`:

```json
{
  "id": "my-new-game",
  "type": "game",
  "status": "live",
  "featured": false,
  "year": 2027,
  "title": { "ar": "اسم اللعبة", "en": "Game name" },
  "tagline": { "ar": "جملة قصيرة", "en": "Short tagline" },
  "description": { "ar": "وصف…", "en": "Description…" },
  "cover": "assets/projects/my-new-game/cover.webp",
  "url": "https://my-new-game.vercel.app",
  "tags": ["PWA"],
  "platforms": ["Web", "Android"],
  "accent": "#FFDA35"
}
```

| الحقل | القيم |
|---|---|
| `type` | `game` (قسم الألعاب) · `app` (التطبيقات) · `web` (المشاريع) |
| `status` | `live` متاح · `beta` تجريبي · `dev` قيد التطوير · `soon` قريبًا |
| `url` | رابط `https://…` للعب أو الفتح. خلّيه فارغ إذا مازال ما تنشرش |
| `featured` | `true` = يطلع كـ«اللعبة المميّزة» في الرئيسية (لازم `live`) |
| `secret` | `true` = بطاقة غامضة «?» في «قريبًا» |
| `hidden` | `true` = ما يطلعش في الموقع |

المشاريع اللي حالتها `dev` ولّا `soon` تطلع زادة في قسم **قريبًا**.

3. زيد خبر في `data/updates.json` (اختياري).
4. `npm test` ← commit ← push. Vercel ينشر وحدو.

## الهوية البصرية

- الشعار هو نفسو متاع `kosay-studio.js` في تفدليكة (مرسوم SVG، ما تبدّلش).
- الألوان: خلفية `#0F0F12` · كريمي `#FFF8E8` · أصفر `#FFDA35` · أحمر `#FF4747`.
- الخطوط: Alexandria و Tajawal (رخصة OFL)، محمّلين من الموقع نفسو.
- البانرات في `assets/brand/` (PNG بالجودة الأصلية + WebP للموقع):
  - `kosay-studio-banner-1920x1080.png` البانر الرئيسي
  - `kosay-studio-banner-youtube-2560x1440.png` يوتيوب (المحتوى داخل المنطقة الآمنة 1546×423)
  - `kosay-studio-header-1500x500.png` X / Twitter
  - `og-1200x630.png` صورة المشاركة
- مصدر البانرات: `brand/src/brand.html`. باش تعاود تصنعهم: `npm run dev` ثمّ `npm run brand`.

## الهيكلة

```
index.html        الصفحة (كل الأقسام)
404.html
css/style.css
js/app.js         يبني الأقسام من البيانات
js/i18n.js        النصوص بالعربي والإنجليزي
data/projects.json   ← سجلّ المشاريع المركزي
data/updates.json    ← الأخبار
assets/brand/     الشعار والبانرات
assets/projects/  أغلفة المشاريع
brand/            مصدر البانرات (ما يتنشرش)
scripts/          خادم محلّي + الاختبارات (ما يتنشروش)
```

## الأمان

ما فما حتى مفتاح API ولا معلومة خاصة في المستودع، و `npm test` يثبّت هذا.

---
Designed & Developed by **Kosay · KOSAY STUDIO**
