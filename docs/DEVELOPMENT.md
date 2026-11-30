# راهنمای توسعه و اجرای محلی

## پیش‌نیازها

- مرورگر به‌روز
- Python 3 برای اجرای یک سرور استاتیک محلی (یا هر static server معادل)
- Node.js 22 برای اجرای بررسی‌های فعلی پروژه
- دسترسی به پروژهٔ Supabase متصل به برنامه، برای قابلیت‌های مبتنی بر حساب و داده

این ریپازیتوری در حال حاضر package.json، اسکریپت build مبتنی بر npm یا وابستگی نصب‌شونده با npm ندارد.

## دریافت کد

~~~~bash
git clone https://github.com/m77460289-gif/Anime-store.git
cd Anime-store
~~~~

## اجرای محلی

از ریشهٔ پروژه اجرا کنید:

~~~~bash
python -m http.server 8000 --bind 127.0.0.1
~~~~

سپس صفحهٔ اصلی را باز کنید:

~~~~text
http://127.0.0.1:8000/
~~~~

در ویندوز، در صورت نیاز می‌توان از py -m http.server 8000 --bind 127.0.0.1 استفاده کرد.

## اتصال Supabase

کلاینت مرورگر در assets/js/supabase-client.js ساخته می‌شود. این فایل نشانی پروژه و کلید Publishable/عمومی موردنیاز مرورگر را مصرف می‌کند.

- فقط از کلید Publishable/عمومی استفاده کنید.
- کلید service_role را هرگز در JavaScript مرورگر قرار ندهید.
- نشانی محلی http://127.0.0.1:8000 را در تنظیمات URL و Redirect مجاز Supabase Auth، متناسب با جریان ورود پروژه، اضافه کنید.
- برای ورود مدیر به حسابی نیاز است که نقش مجاز آن از مسیر مدیریتی و قابل اعتماد در Supabase تنظیم شده باشد.

### محدودیت ساخت دیتابیس تازه

فایل‌های موجود در supabase/migrations هنوز تمام ساختار موردنیاز برنامه را پوشش نمی‌دهند. در نتیجه، داشتن یک پروژهٔ Supabase خالی و واردکردن Migrationهای فعلی برای اجرای کامل نیگا کافی نیست. تا زمان تهیهٔ Migration پایه و نسخه‌بندی‌شده، از این ریپازیتوری به‌عنوان دستورالعمل کامل ساخت دیتابیس تازه استفاده نکنید.

## بررسی کد

با Node.js 22، از ریشهٔ پروژه اجرا کنید:

~~~~bash
node --check assets/js/supabase-client.js
node --check assets/js/main.js
node --check assets/js/store.js
node --check assets/js/admin.js
node --check assets/js/coupons.js
node --check assets/js/product.js
node --check scripts/audit-site.mjs
node scripts/audit-site.mjs
node --test
~~~~

اسکریپت audit ارجاع‌های محلی src و href در HTML و url() در CSS را بررسی می‌کند. این اسکریپت رفتار تعاملی، پاسخ دیتابیس یا امنیت را آزمایش نمی‌کند.

## انتشار

انتشار فعلی با GitHub Actions انجام می‌شود:
- شاخهٔ مقصد: main
- فایل workflow: .github/workflows/pages.yml
- خروجی: GitHub Pages
- اجرای دستی: از بخش Actions و workflow با نام Deploy static site to GitHub Pages

Push به main انتشار را فعال می‌کند. پیش از ادغام تغییرات، وضعیت اجرای workflow را بررسی کنید.

## عیب‌یابی اولیه

- اگر کلاینت Supabase بارگذاری نمی‌شود، دسترسی مرورگر به CDN و نشانی فایل اسکریپت را بررسی کنید.
- اگر ورود یا Redirect کار نمی‌کند، تنظیمات URL مجاز Supabase Auth را با نشانی محلی تطبیق دهید.
- اگر داده‌ای نمایش داده نمی‌شود، خطای Console و مجوزهای RLS جدول مربوط را بررسی کنید.
- اگر صفحه در ریشهٔ مخزن کار می‌کند اما در مسیر دیگری نه، مسیر نسبی دارایی‌ها را با اسکریپت audit بررسی کنید.
