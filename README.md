# مرکز طراحی و چاپ بلوط — Sitebalut

فروشگاه/سایت فروش خدمات چاپ و طراحی **مرکز طراحی و چاپ بلوط** (چاپ روی لیوان، لباس، بنر و تابلو، طراحی لوگو و بنر) با:

- صفحه اصلی زیبا و جذاب
- یک صفحه **لندینگ حرفه‌ای** برای هر محصول
- فروش اقساطی (پرداخت اقساطی بعداً با اسنپ‌پی متصل می‌شود)
- پنل **ادمین** برای آمار، مدیریت محصولات و سفارشات
- مستقر شدن روی **Cloudflare Workers**

## فهرست محتوای فنی (Tech Stack)

| بخش | انتخاب | دلیل |
|---|---|---|
| فرانت‌اند | **Astro + Tailwind CSS v4** | لندینگ‌پیچ‌ها بسیار سبک و سریع، ساختار مبتنی بر کامپونت، مناسب SEO |
| بک‌اند | **Astro API routes + TypeScript** | اجرای همان کد TypeScript روی Cloudflare Workers، بدون نیاز به سرور جداگانه |
| پایگاه داده | **Cloudflare D1 (SQLite)** | SQL ساده برای محصولات، سفارشات و آمار، یکپارچه با Workers |
| پنل ادمین | **Astro pages + client JS** | پنل سبک با auth Cookie (HMAC-SHA256) |
| مستقرسازی | **Cloudflare Workers** (via `@astrojs/cloudflare`) | اجرای full-stack روی Workers، قیمت پایین، performance عالی |
| دیباگ/اجرا | **Wrangler** | `wrangler dev` برای دیباگ لوکال، `wrangler deploy` برای استقرار |

**خلاصه: هم فرانت و هم بک‌اند در یک زبان — TypeScript**، با Astro به‌عنوان فرانت‌اند و API routes به‌عنوان بک‌اند، همه روی یک Cloudflare Worker.

## شروع

```bash
npm install

# دیباگ لوکال (با D1 لوکال)
npm run dev

# ساخت برای استقرار
npm run build

# استقرار
npm run deploy
```

## مدیریت پایگاه داده

```bash
# ساخت schema (لوکالِ D1)
npm run db:init

# افزودن داده‌های اولیه (نمونه محصولات)
npm run db:seed
```

برای پایگاه داده راه دور:

```bash
npx wrangler d1 create sitebalut-db
# id را در wrangler.toml در کنار database_id بنویسید
npm run db:init:remote
npm run db:seed:remote
```

## جزئیات ساختار

- `src/pages/index.astro` — صفحه اصلی (hero، دسته‌بندی‌ها، محصولات، روند کار، CTA)
- `src/pages/product/[slug].astro` — صفحه لندینگ هر محصول (گالری، قیمت نقد/اقساطی، فرم سفارش)
- `src/pages/admin/*` — پنل ادمین (login، dashboard، محصولات، سفارشات)
- `src/pages/api/*` — API back-end (products، orders، auth)
- `src/lib/db.ts` — تعامل با D1
- `src/lib/auth.ts` — auth Cookie برای پنل ادمین
- `src/db/schema.sql` — ساختار جدول‌ها

## تنظیم رمز عبور ادمین

در `wrangler.toml`:

```toml
[vars]
ADMIN_PASSWORD = "رمزعبور-توصیه‌شده"
ADMIN_SECRET = "یک‌رشته‌ی تصادفی‌خیلی-طول‌دار"
```

ورود ادمین در `/admin/login` انجام می‌شود.

## اتصال پرداخت اقساطی (اسنپ‌پی) در آینده

- یک endpoint مثل `/api/payment/snappay` اضافه می‌شود.
- با callback/webhook از اسنپ‌پی، وضعیت سفارش در جدول `orders` به `approved` تغییر می‌کند.
- جدول `orders` آماده‌سازی شده: `status`، `amount`، اطلاعات مشتری.

## ساختار پایگاه داده

- **products** — هر محصول یک صفحه لندینگ دارد (slug، عنوان، توضیح، قیمت نقد/اقساطی، گالری، مزایا)
- **orders** — سفارشات مشتریان با وضعیت (pending/approved/cancelled)
