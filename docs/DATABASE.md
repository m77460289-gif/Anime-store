# نقشهٔ داده‌ها و قراردادهای Supabase

این سند بر اساس فراخوانی‌های موجود در کد سمت کاربر تهیه شده است. فهرست زیر جایگزین Schema کامل PostgreSQL، تعریف Constraintها یا Migration اجرایی نیست.

## دامنه‌های دادهٔ شناخته‌شده

| دامنه | جدول‌ها یا منابع مشاهده‌شده در کد |
|---|---|
| حساب و مشتری | profiles و Supabase Auth |
| کاتالوگ | categories، products، product_variants |
| سفارش | orders، order_items، order_status_history |
| ارسال | shipping_methods و فیلدهای رهگیری سفارش |
| خدمات پس از فروش | return_requests |
| تخفیف | coupons |
| پشتیبانی | support_messages |
| دیدگاه | reviews |
| انبار | inventory_movements |
| وفاداری و کمپین | loyalty_settings، loyalty_wallets، loyalty_transactions، marketing_campaigns |

## توابع RPC مشاهده‌شده

| تابع | کاربرد در برنامه |
|---|---|
| place_order | ثبت سفارش |
| validate_coupon | اعتبارسنجی کد تخفیف |
| get_loyalty_summary | دریافت خلاصهٔ وضعیت وفاداری |
| redeem_loyalty_points | مصرف امتیاز وفاداری |
| adjust_inventory | ثبت اصلاح یا گردش موجودی |
| create_marketing_campaign | ایجاد کمپین بازاریابی |

این فهرست از نام‌هایی استخراج شده است که کد فرانت‌اند فراخوانی می‌کند. توابع و Triggerهای داخلی دیگری ممکن است در دیتابیس وجود داشته باشند.

## Storage

نام Bucketهای مشاهده‌شده در کد:
- niga-products: فایل‌های مرتبط با محصولات
- niga-return-evidence: فایل‌های شواهد درخواست مرجوعی

سیاست‌های دسترسی هر Bucket باید جداگانه در Supabase بررسی شوند. عمومی‌بودن تصویر محصول نباید به عمومی‌شدن مدارک مرجوعی منجر شود.

## وضعیت نسخه‌بندی Schema

در حال حاضر پوشهٔ supabase/migrations فقط یک Migration ثبت‌شده دارد:

20261129101329_restrict_profile_update_columns.sql

این Migration مجوز به‌روزرسانی پروفایل را به ستون‌های مشخص محدود می‌کند. ساختار پایهٔ تمام جدول‌ها، توابع، Triggerها، Constraintها، Policyها و Bucketها هنوز به‌طور کامل در ریپازیتوری نسخه‌بندی نشده است.

## اقدام لازم برای بازتولیدپذیری

پیش از آنکه بتوان یک Supabase project خالی را از روی Git بازسازی کرد، باید:
1. Schema فعلی دیتابیس از منبع معتبر استخراج و بازبینی شود.
2. Migration پایه برای جدول‌ها، نوع‌ها، Constraintها و Indexها تهیه شود.
3. توابع، Triggerها و Policyها به Migrationهای قابل اجرا منتقل شوند.
4. تنظیمات Storage و سیاست‌های Bucket مستند شوند.
5. یک محیط تازه یا موقت برای اجرای Migrationها و تست آن‌ها استفاده شود.
6. داده‌های واقعی یا اطلاعات شخصی مشتریان وارد Migration یا مخزن عمومی نشوند.

تا تکمیل این مراحل، Migrationهای فعلی را مجموعهٔ کامل راه‌اندازی دیتابیس در نظر نگیرید.
