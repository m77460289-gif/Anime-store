# نقشهٔ داده‌ها و قراردادهای Supabase

این سند بر اساس فراخوانی‌های موجود در کد سمت کاربر و ممیزی فقط‌خواندنی دیتابیس عملیاتی تهیه شده است. این سند جایگزین Schema کامل PostgreSQL یا Migration اجرایی نیست.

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

## ممیزی فقط‌خواندنی Schema — ۳۰ نوامبر ۲۰۲۶

خروجی کاتالوگ PostgreSQL در پروژهٔ عملیاتی:
- ۱۷ جدول در schema عمومی
- ۱۷۳ ستون
- ۱۷ تابع در schema عمومی
- ۱۴ Trigger غیرسیستمی
- ۳۳ Policy ثبت‌شده در schema عمومی
- RLS روی هر ۱۷ جدول فعال است؛ فعال‌بودن RLS به‌تنهایی صحت Policyها را اثبات نمی‌کند.

## وضعیت نسخه‌بندی Schema

تاریخچهٔ دیتابیس عملیاتی ۱۹ Migration ثبت‌شده دارد؛ ریپازیتوری ۹ فایل Migration دارد:

| نسخه | نام Migration |
|---|---|
| 20261129101329 | restrict_profile_update_columns |
| 20261129103003 | add_order_shipping_tracking |
| 20261129141247 | create_product_variants |
| 20261129141422 | support_variant_orders_and_stock |
| 20261129150723 | create_return_exchange_workflow |
| 20261129152028 | warehouse_inventory_management |
| 20261129152158 | allow_historical_inventory_after_item_deletion |
| 20261129152325 | refine_inventory_movement_tracking |
| 20261129152421 | index_inventory_movement_actor |
| 20261129154433 | customer_loyalty_and_marketing |
| 20261129175938 | fix_variant_stock_restore_on_order_cancel |
| 20261130125556 | restrict_return_refund_trigger_execution |
| 20261130132547 | restrict_customer_insert_columns |
| 20261130133119 | restrict_trigger_function_execution |
| 20261130133246 | allow_cleanup_of_unlinked_return_evidence |
| 20261130133941 | add_missing_foreign_key_indexes |
| 20261130140526 | reject_inventory_movements_for_unlimited_stock |
| 20261130141220 | remove_automatic_order_payment_transitions |
| 20261130141644 | 20261130142500_restrict_public_api_table_privileges |

فایل‌های موجود در Git:
- `20261129101329_restrict_profile_update_columns.sql`
- `20261130125556_restrict_return_refund_trigger_execution.sql`
- `20261130132547_restrict_customer_insert_columns.sql`
- `20261130133119_restrict_trigger_function_execution.sql`
- `20261130133246_allow_cleanup_of_unlinked_return_evidence.sql`
- `20261130133941_add_missing_foreign_key_indexes.sql`
- `20261130140526_reject_inventory_movements_for_unlimited_stock.sql`
- `20261130141220_remove_automatic_order_payment_transitions.sql`
- `20261130141644_restrict_public_api_table_privileges.sql`

بنابراین ۱۰ Migration ثبت‌شدهٔ دیگر در Git موجود نیستند و Schema پایه نیز هنوز به‌صورت یک مجموعهٔ کامل قابل بازسازی نسخه‌بندی نشده است. این اختلاف به‌عنوان **Migration drift** ثبت می‌شود و باید پیش از اجرای `db reset` یا استقرار خودکار Schema برطرف شود.

Migration دوم دسترسی مستقیم API به تابع تریگر `apply_return_request_refund()` را برای `PUBLIC`، `anon` و `authenticated` می‌بندد؛ خود Trigger همچنان به تابع متصل است.

Migration پنجم Policy حذف فایل‌های Bucket خصوصی شواهد مرجوعی را اضافه می‌کند. مشتری فقط می‌تواند فایل‌های بدون رکورد مرجوعی را از پوشهٔ UID خودش حذف کند؛ فایل متصل به درخواست ثبت‌شده قابل حذف توسط مشتری نیست. این Policy مسیر پاک‌سازی فایل را در صورت شکست INSERT درخواست فعال می‌کند.

Migration چهارم مجوز اجرای مستقیم پنج تابع صرفاً Trigger را از `PUBLIC`، `anon` و `authenticated` می‌گیرد. این تغییر به اجرای خود Triggerها لطمه نمی‌زند؛ بررسی پس از اعمال تأیید کرد هر پنج تابع همچنان به Triggerهای اصلی متصل‌اند.

Migration سوم مجوز INSERT نقش authenticated را در سه جدول `return_requests`، `support_messages` و `reviews` به ستون‌هایی که فرم‌های مشتری واقعاً می‌فرستند محدود می‌کند. ستون‌های مدیریتی و حسابداری از INSERT مشتری حذف شده‌اند. دسترسی INSERT برای anon روی این سه جدول نیز لغو شده است. بررسی `has_column_privilege` در دیتابیس تأیید کرد ستون‌های حساس مانند `status`، `admin_note`، `refund_amount`، `refunded_at` و وضعیت پیام پشتیبانی برای INSERT توسط authenticated قابل نوشتن نیستند.

## اقدام لازم برای بازتولیدپذیری

پیش از آنکه بتوان یک Supabase project خالی را از روی Git بازسازی کرد، باید:
1. Schema فعلی دیتابیس از منبع معتبر استخراج و بازبینی شود.
2. Migration پایه برای جدول‌ها، نوع‌ها، Constraintها و Indexها تهیه شود.
3. توابع، Triggerها و Policyها به Migrationهای قابل اجرا منتقل شوند.
4. تنظیمات Storage و سیاست‌های Bucket مستند شوند.
5. یک محیط تازه یا موقت برای اجرای Migrationها و تست آن‌ها استفاده شود.
6. داده‌های واقعی یا اطلاعات شخصی مشتریان وارد Migration یا مخزن عمومی نشوند.
7. ۱۰ Migration ثبت‌شدهٔ فاقد فایل متناظر در Git بررسی و بدون اجرای مجدد تغییرات روی دیتابیس زنده، اصلاح شوند.

تا تکمیل این مراحل، Migrationهای فعلی را مجموعهٔ کامل راه‌اندازی دیتابیس در نظر نگیرید. در Supabase CLI نسخهٔ ۳، فرمان‌های دیتابیس به‌صورت پیش‌فرض روی محیط محلی اجرا می‌شوند؛ برای عملیات روی پروژهٔ میزبانی‌شده باید مقصد `--remote` را صریح مشخص کرد. پیش از هر فرمان تغییردهندهٔ محیط راه‌دور، مقصد و اثر آن بازبینی شود.


## تکمیل ممیزی Indexهای کلید خارجی — ۳۰ نوامبر ۲۰۲۶

هفت کلید خارجی فاقد Index مستقل یا Index پوشاننده با ستون ابتدایی شناسایی و اصلاح شدند:
- `order_items.product_id`
- `order_items.variant_id`
- `order_status_history.changed_by`
- `orders.shipping_method_id`
- `return_requests.order_id`
- `reviews.user_id`
- `support_messages.user_id`

Migration عملیاتی و فایل متناظر در Git:
`20261130133941_add_missing_foreign_key_indexes.sql`

Indexها برای بهبود بررسی ارجاع‌های کلید خارجی هنگام حذف/تغییر رکوردهای والد و برخی Joinها اضافه شده‌اند. با توجه به اندازهٔ فعلی کوچک جداول، انتظار بهبود محسوس زمان پاسخ در حال حاضر مطرح نیست؛ هدف اصلی جلوگیری از اسکن کامل جدول‌ها با رشد داده است. تصمیمی دربارهٔ حذف Indexهای کم‌استفاده گرفته نشده است.


## اصلاح قرارداد موجودی نامحدود — ۳۰ نوامبر ۲۰۲۶

تابع `adjust_inventory` برای هر دو نوع محصول و تنوع، مقدار موجودی را بدون تبدیل `NULL` می‌خواند. اگر مقدار `NULL` باشد، عملیات انبار با خطای کنترل‌شده رد می‌شود؛ `NULL` در مدل داده به معنی موجودی نامحدود است و نباید با ورود/خروج/اصلاح عددی به موجودی محدود تبدیل شود. Migration متناظر: `20261130140526_reject_inventory_movements_for_unlimited_stock.sql`.


## سخت‌سازی مجوزهای Data API — ۳۰ نوامبر ۲۰۲۶

Migration `20261130141644_restrict_public_api_table_privileges.sql` دسترسی نقش anon را به SELECT روی پنج جدول عمومی موردنیاز فروشگاه محدود می‌کند: categories، products، product_variants، reviews و shipping_methods. نقش anon روی سایر جدول‌های public هیچ مجوز جدولی ندارد. مجوز INSERT مستقیم authenticated روی profiles حذف شده و ساخت پروفایل از Trigger ثبت‌نام باقی است. همچنین مجوزهای TRUNCATE، REFERENCES و TRIGGER برای نقش‌های عمومی/احراز هویت‌شده حذف و Default Privileges مالک postgres برای جدول‌ها، Sequenceها و توابع جدید به حالت fail-closed تغییر داده شد.

پس از این Migration، شمار تاریخچه دیتابیس ۱۹ و شمار فایل‌های موجود در Git برابر ۹ است؛ ۱۰ Migration تاریخی هنوز در ریپازیتوری موجود نیستند. این دو Migration جدید به اختلاف تاریخی اضافه نمی‌شوند، چون فایل و نسخه ثبت‌شدهٔ هر دو در Git وجود دارد.

## ممیزی RLS، چرخهٔ مرجوعی و Storage خصوصی — ۳۰ نوامبر ۲۰۲۶

### جداول سفارش و مرجوعی

- return_requests: Policy ایجاد برای authenticated شرط auth.uid() = user_id دارد؛ Policy خواندن فقط مالک درخواست یا مدیر را می‌پذیرد؛ Policy UPDATE فقط is_admin() را می‌پذیرد. Policy حذف مشتری وجود ندارد.
- Trigger validate_return_request_before_insert تعلق سفارش به کاربر، تعلق آیتم به سفارش، لغونشدن سفارش و quantity <= order_items.quantity را کنترل می‌کند.
- مجوز INSERT authenticated در سطح ستون‌ها به داده‌های فرم محدود شده است. ستون‌های status، admin_note، refund_amount و refunded_at برای INSERT مشتری مجوز ندارند. UPDATE سطح جدول برای authenticated وجود دارد، اما RLS فقط مدیر را عبور می‌دهد.
- orders و order_items: مشتری فقط سفارش‌های خود و آیتم‌های همان سفارش را می‌خواند؛ Policy مدیریتی ALL به is_admin() محدود است. inventory_movements فقط Policy خواندن مدیر دارد. این نتیجه از کاتالوگ Policy و مجوزهای عملیاتی به دست آمده و هنوز جایگزین تست HTTP دو حساب مستقل نیست.

### Bucketهای Storage

| Bucket | عمومی | سقف | MIME مجاز |
|---|---:|---:|---|
| niga-products | بله | ۵ MB | JPEG, PNG, WebP, AVIF |
| niga-return-evidence | خیر | ۵ MB | JPEG, PNG, WebP |

- شواهد مرجوعی فقط در پوشه UID صاحب حساب قابل آپلود است؛ خواندن برای مالک پوشه یا مدیر مجاز است.
- مشتری فقط می‌تواند فایل بدون رکورد مرجوعی را از پوشه خودش حذف کند. فایل متصل به درخواست ثبت‌شده قابل حذف توسط مشتری نیست.
- پنل مدیر برای مشاهده مدرک از Signed URL با اعتبار ۳۰۰ ثانیه استفاده می‌کند.
- در صورت شکست ثبت درخواست، کد فرانت‌اند حذف فایل آپلودشده را تلاش می‌کند؛ Policy دیتابیس حذف را به فایل یتیم محدود می‌کند.

### Trigger بازپرداخت و یافتهٔ باز

apply_return_request_refund() یک Trigger Function از نوع SECURITY DEFINER با search_path خالی است. اجرای مستقیم از نقش‌های عمومی لغو شده و بدنه تابع قبل از محاسبه مالی، auth.uid() و is_admin() را بررسی می‌کند. تابع سفارش و آیتم را قفل می‌کند، تعداد مرجوعی تأییدشده را جمع می‌زند، مبلغ تخفیف تخصیص‌یافته را کسر می‌کند و بازپرداخت را به مانده مبلغ سفارش محدود می‌کند.


تست HTTP با نشست واقعی مشتری/مدیر و آزمون Signed URL از نشست مشتری هنوز انجام نشده است.

## جلوگیری از بازپرداخت سفارش پرداخت‌نشده — ۳۰ نوامبر ۲۰۲۶

Migration 20261130173000_reject_refunds_for_unpaid_orders.sql تابع apply_return_request_refund() را به‌روزرسانی می‌کند. تابع پس از قفل سفارش، فقط وضعیت پرداخت paid یا partially_refunded را می‌پذیرد و در صورت NULL یا هر وضعیت دیگر، پیش از محاسبه مبلغ و نوشتن داده‌های بازپرداخت خطا می‌دهد. قفل سفارش باعث می‌شود بررسی وضعیت پرداخت و محاسبه حسابداری در برابر تأیید هم‌زمان درخواست‌ها روی همان سفارش سریالی بماند. ویژگی SECURITY DEFINER و search_path خالی حفظ شده‌اند.

آزمون عملی در یک تراکنش انجام شد: برای یک سفارش پرداخت‌شده، وضعیت پرداخت داخل تراکنش به unpaid تغییر داده شد؛ Trigger تأیید مرجوعی خطای مورد انتظار را صادر کرد؛ سپس تراکنش کامل Rollback شد. هیچ رکورد یا تغییر وضعیت آزمایشی در دادهٔ زنده باقی نماند. CI نیز تست ساختاری ترتیب guard نسبت به قفل و محاسبه بازپرداخت را اجرا می‌کند.

نسخهٔ ثبت‌شده در جدول تاریخچهٔ Supabase برای این Migration برابر `20261130171111` است؛ نام منطقی Migration و فایل Git برابر `20261130173000_reject_refunds_for_unpaid_orders` باقی می‌ماند. پس از آزمون تراکنشی، شمار درخواست‌های آزمایشی باقی‌مانده صفر و شمار سفارش‌های `unpaid` در لحظهٔ راستی‌آزمایی صفر بود.


## اعتبارسنجی مالکیت مسیر مدرک مرجوعی — ۳۰ نوامبر ۲۰۲۶

Migration منطقی `20261130174000_validate_return_evidence_owner` تابع Trigger `validate_return_request()` را به‌روزرسانی کرد. اگر `evidence_path` مقدار داشته باشد، باید دقیقاً الگوی `<user_id>/<request_id>/evidence.(jpg|png|webp)` را داشته باشد؛ بنابراین مسیر فایل کاربر دیگر یا فایل دیگری در همان پوشه به درخواست متصل نمی‌شود. نسخه ثبت‌شده در تاریخچه Supabase برابر `20261130171737` است.

آزمون تراکنشی با هویت JWT شبیه‌سازی‌شدهٔ مالک سفارش اجرا شد: مسیر با پوشه کاربر دیگر رد شد و مسیر منطبق با UID و شناسه درخواست پذیرفته شد؛ تراکنش در پایان Rollback شد. بررسی ACL نیز نشان داد authenticated مجوز UPDATE و DELETE سطح جدول دارد، اما Policy UPDATE فقط مدیر را مجاز می‌کند و Policy حذف مشتری وجود ندارد؛ INSERT همچنان به ستون‌های فرم مشتری محدود است.


## دسترسی عملیات سفارش و حساب مشتری — ۳۰ نوامبر ۲۰۲۶

Policyهای سفارش و آیتم سفارش: مشتری SELECT محدود به سفارش‌های متعلق به auth.uid() دارد؛ مدیر از طریق is_admin() دسترسی مدیریتی ALL دارد. برای مشتری Policy UPDATE/DELETE تعریف نشده است. در profiles، مشتری فقط ردیف خود را با USING و WITH CHECK به‌روزرسانی می‌کند و مجوز ستونی UPDATE روی id و role ندارد؛ مجوز full_name برقرار است. پیام‌های پشتیبانی فقط توسط مالک ایجاد/خوانده می‌شوند و تغییر وضعیت مدیریتی به is_admin() محدود است. نظر مشتری فقط با is_approved=false قابل INSERT است؛ خواندن عمومی فقط نظر تأییدشده را نشان می‌دهد.

آزمون تراکنشی با نقش authenticated و یک حساب customer اجرا شد: تغییر محصول و سفارش متعلق به حساب دیگر مجاز نبود، تغییر role پروفایل به‌دلیل نبود مجوز ستونی رد شد و به‌روزرسانی فیلد مجاز full_name پذیرفته شد. تراکنش Rollback شد. هیچ تغییر داده‌ای باقی نماند. برای orders، در زمان ممیزی سفارش متعلق به دو حساب customer موجود نبود؛ کنترل منع UPDATE مشتری علاوه بر آزمون منفی، از Policy catalog (نبود Policy UPDATE مشتری) تأیید شد.
