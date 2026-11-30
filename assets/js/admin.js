(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const read = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
  const safeImageUrl = value => { const raw = String(value ?? "").trim(); if (!raw) return ""; try { const parsed = new URL(raw, location.href); if (!["http:", "https:"].includes(parsed.protocol)) return ""; return /^[a-z][a-z\d+.-]*:/i.test(raw) || raw.startsWith("//") ? parsed.href : raw; } catch { return ""; } };
  const money = value => new Intl.NumberFormat("fa-IR").format(Number(value) || 0) + " تومان";
  const number = value => new Intl.NumberFormat("fa-IR").format(Number(value) || 0);
  const statusText = status => ({
    PENDING: "در انتظار تأیید",
    PROCESSING: "در حال آماده‌سازی",
    SHIPPED: "ارسال شده",
    COMPLETED: "تکمیل شده",
    PARTIALLY_RETURNED: "مرجوعی جزئی",
    RETURNED: "مرجوع شده",
    CANCELLED: "لغو شده"
  }[status] || status || "نامشخص");

  const section = $("#adminSection");
  if (!section) return;

  const navLink = $("#adminNav");
  const originalGrid = $(".admin-grid", section);
  if (!originalGrid) return;

  const productForm = $("#productAdminForm", originalGrid);
  const orderCard = originalGrid.children[1];
  const shell = document.createElement("div");
  shell.className = "admin-shell";
  shell.innerHTML = `
    <div class="admin-stats" id="adminStats" aria-live="polite"></div>
    <div class="admin-workspace">
      <div class="admin-section-toolbar">
        <button type="button" class="admin-menu-toggle" id="adminMenuOpen" aria-controls="adminMenuOverlay" aria-expanded="false">
          <span class="admin-menu-toggle-icon" aria-hidden="true">☰</span>
          <span>منوی مدیریت</span>
        </button>
        <div class="admin-current-section" aria-live="polite">
          <small>بخش فعلی</small>
          <strong id="adminCurrentSectionTitle">نمای کلی فروشگاه</strong>
        </div>
      </div>
      <div class="admin-menu-overlay" id="adminMenuOverlay" hidden>
        <aside class="admin-side-menu" role="dialog" aria-modal="true" aria-labelledby="adminMenuTitle" tabindex="-1">
          <div class="admin-side-menu-head">
            <div>
              <small>داشبورد نیگا</small>
              <h3 id="adminMenuTitle">منوی مدیریت</h3>
            </div>
            <button type="button" class="admin-menu-close" id="adminMenuClose" aria-label="بستن منو">×</button>
          </div>
          <nav class="admin-menu-nav" aria-label="بخش‌های پنل مدیریت">
            <div class="admin-menu-group">
              <span>نمای کلی</span>
              <button type="button" class="admin-menu-item active" data-admin-tab="overview"><i aria-hidden="true">⌂</i><b>نمای کلی فروشگاه</b></button>
            </div>
            <div class="admin-menu-group">
              <span>مدیریت کالا و انبار</span>
              <button type="button" class="admin-menu-item" data-admin-tab="products"><i aria-hidden="true">▦</i><b>مدیریت محصولات</b></button>
              <button type="button" class="admin-menu-item" data-admin-tab="inventory"><i aria-hidden="true">▤</i><b>مدیریت انبار</b></button>
              <button type="button" class="admin-menu-item" data-admin-tab="categories"><i aria-hidden="true">▧</i><b>مدیریت دسته‌بندی‌ها</b></button>
            </div>
            <div class="admin-menu-group">
              <span>سفارش و ارسال</span>
              <button type="button" class="admin-menu-item" data-admin-tab="orders"><i aria-hidden="true">▣</i><b>مدیریت سفارش‌ها</b></button>
              <button type="button" class="admin-menu-item" data-admin-tab="returns"><i aria-hidden="true">↩</i><b>مرجوعی و تعویض</b></button>
              <button type="button" class="admin-menu-item" data-admin-tab="shipping"><i aria-hidden="true">⇢</i><b>روش‌های ارسال</b></button>
            </div>
            <div class="admin-menu-group">
              <span>مشتریان و ارتباط</span>
              <button type="button" class="admin-menu-item" data-admin-tab="customers"><i aria-hidden="true">♙</i><b>مشتریان</b></button>
              <button type="button" class="admin-menu-item" data-admin-tab="messages"><i aria-hidden="true">✉</i><b>پیام‌های دریافتی</b></button>
              <button type="button" class="admin-menu-item" data-admin-tab="reviews"><i aria-hidden="true">☆</i><b>نظرات مشتریان</b></button>
            </div>
            <div class="admin-menu-group">
              <span>فروش و بازاریابی</span>
              <button type="button" class="admin-menu-item" data-admin-tab="reports"><i aria-hidden="true">▥</i><b>گزارش فروش</b></button>
              <button type="button" class="admin-menu-item" data-admin-tab="coupons"><i aria-hidden="true">٪</i><b>کدهای تخفیف</b></button>
              <button type="button" class="admin-menu-item" data-admin-tab="loyalty"><i aria-hidden="true">◇</i><b>باشگاه مشتریان و بازاریابی</b></button>
            </div>
          </nav>
        </aside>
      </div>
      <section class="admin-view active" data-admin-view="overview">
        <div class="admin-card admin-overview-card">
          <h3>خلاصه فروشگاه</h3>
          <p id="adminOverviewText" class="muted" aria-live="polite"></p>
          <h4>آخرین سفارش‌ها</h4>
          <div id="adminRecentOrders"></div>
        </div>
      </section>
      <section class="admin-view" data-admin-view="products">
        <div id="adminProductFormHost"></div>
        <div class="admin-card admin-list-card">
          <h3>فهرست محصولات</h3>
          <div class="admin-product-search">
            <label for="adminProductSearch">جست‌وجوی محصول</label>
            <div class="admin-product-search-control">
              <span aria-hidden="true">⌕</span>
              <input id="adminProductSearch" type="search" autocomplete="off" placeholder="نام محصول، دسته‌بندی یا شناسه را بنویس..." aria-label="جست‌وجو در فهرست محصولات">
              <small id="adminProductSearchCount" aria-live="polite"></small>
            </div>
          </div>
          <div id="adminProductList"></div>
        </div>
      </section>
      <section class="admin-view" data-admin-view="orders">
        <div id="adminOrderHost"></div>
      </section>
      <section class="admin-view" data-admin-view="returns">
        <div class="admin-card admin-list-card"><h3>درخواست‌های مرجوعی و تعویض</h3><div id="adminReturnRequests"></div></div>
      </section>
      <section class="admin-view" data-admin-view="shipping">
        <div class="admin-card admin-shipping-manager"><h3>افزودن روش ارسال</h3>
          <form id="shippingMethodForm" class="shipping-method-form">
            <label>نام روش ارسال<input name="name" required minlength="2" maxlength="80" placeholder="مثلاً تیپاکس"></label>
            <label>هزینه ارسال (تومان)<input name="price" type="number" min="0" step="1000" required placeholder="مثلاً ۷۵۰۰۰"></label>
            <label>توضیحات برای مشتری<input name="description" maxlength="180" placeholder="مثلاً تحویل سریع‌تر در شهرهای تحت پوشش"></label>
            <label>الگوی لینک رهگیری (اختیاری)<input name="trackingUrlTemplate" type="url" maxlength="1000" dir="ltr" placeholder="https://.../{code}"></label>
            <button class="button button-primary" type="submit">ذخیره روش ارسال</button><p id="shippingMethodFeedback" class="form-feedback" aria-live="polite"></p>
          </form>
        </div><div class="admin-card admin-list-card"><h3>روش‌های ارسال فروشگاه</h3><div id="shippingMethodList"></div></div>
      </section>
      <section class="admin-view" data-admin-view="customers">
        <div class="admin-card admin-list-card">
          <h3>فهرست مشتریان</h3>
          <div id="adminUsers"></div>
        </div>
      </section>
      <section class="admin-view" data-admin-view="inventory">
        <div class="admin-card inventory-summary-card"><h3>وضعیت موجودی انبار</h3><div id="inventorySummary" class="inventory-summary"></div></div>
        <div class="admin-card inventory-movement-card"><h3>ثبت گردش کالا</h3>
          
          <form id="inventoryMovementForm" class="inventory-movement-form">
            <label class="inventory-item-field">کالا یا تنوع
              <div class="inventory-picker">
                <div class="inventory-picker-search">
                  <span aria-hidden="true">⌕</span>
                  <input id="inventoryItemSearch" type="search" inputmode="search" autocomplete="off" placeholder="نام کالا، SKU، رنگ، سایز یا مدل..." aria-label="جست‌وجوی کالا در فهرست انبار" aria-controls="inventoryItemSelect">
                  <small id="inventoryItemSearchCount" aria-live="polite">در حال بارگذاری…</small>
                </div>
                <select id="inventoryItemSelect" name="item" required><option value="">در حال بارگذاری فهرست...</option></select>
                
                <div id="inventorySelectedItem" class="inventory-selected-item" aria-live="polite"></div>
              </div>
            </label>
            <label>نوع عملیات<select name="movementType" id="inventoryMovementType" required><option value="inbound">ورود به انبار</option><option value="outbound">خروج از انبار</option><option value="adjustment">اصلاح / شمارش موجودی</option></select></label>
            <label><span id="inventoryQuantityLabel">تعداد ورودی</span><input name="quantity" type="number" min="0" max="1000000" step="1" required value="1"></label>
            <label>دلیل عملیات<select name="reason" required><option value="خرید از تأمین‌کننده">خرید از تأمین‌کننده</option><option value="برگشت کالا به انبار">برگشت کالا به انبار</option><option value="کالای آسیب‌دیده">کالای آسیب‌دیده</option><option value="اصلاح شمارش انبار">اصلاح شمارش انبار</option><option value="مصرف داخلی">مصرف داخلی</option><option value="سایر موارد">سایر موارد</option></select></label>
            <label class="inventory-note-field">توضیحات<input name="note" maxlength="1000" placeholder="شماره فاکتور خرید یا توضیح تکمیلی"></label>
            <button class="button button-primary" type="submit">ثبت گردش انبار</button><p id="inventoryMovementFeedback" class="form-feedback" aria-live="polite"></p>
          </form>
        </div>
        <div class="admin-card inventory-alert-card"><h3>هشدار کمبود موجودی</h3><div id="inventoryLowStock"></div></div>
        <div class="admin-card admin-list-card"><h3>موجودی محصولات و تنوع‌ها</h3>
          <div class="inventory-list-tools">
            <label for="inventoryStockSearch">جست‌وجو در فهرست موجودی</label>
            <input id="inventoryStockSearch" type="search" inputmode="search" autocomplete="off" placeholder="نام کالا، SKU، رنگ، سایز یا مدل...">
            <small id="inventoryStockSearchCount" aria-live="polite"></small>
          </div>
          <div id="inventoryStockList"></div>
        </div>
        <div class="admin-card admin-list-card"><h3>تاریخچه ورود، خروج و تغییر موجودی</h3><div id="inventoryMovementHistory"></div></div>
      </section>
      <section class="admin-view" data-admin-view="categories">
        <div class="admin-card admin-category-card">
          <h3>افزودن دسته‌بندی جدید</h3>
          <form id="adminCategoryForm" class="admin-category-form">
            <label>نام دسته‌بندی<input name="name" required maxlength="60" placeholder="مثلاً فیگور و اکشن فیگور"></label>
            <button class="button button-primary" type="submit">افزودن دسته‌بندی</button>
            <p id="adminCategoryFeedback" class="form-feedback" aria-live="polite"></p>
          </form>
        </div>
        <div class="admin-card admin-list-card">
          <h3>دسته‌بندی‌های فروشگاه</h3>
          <div id="adminCategoryList"></div>
        </div>
      </section>
      <section class="admin-view" data-admin-view="messages">
        <div class="admin-card admin-list-card">
          <h3>پیام‌های فرم تماس</h3>
          <div id="adminMessages"></div>
        </div>
      </section>
      <section class="admin-view" data-admin-view="coupons">
        <div class="admin-card admin-coupon-card"><h3>ساخت کد تخفیف</h3><form id="couponAdminForm" class="admin-coupon-form"><label>کد تخفیف<input name="code" required maxlength="40" placeholder="NIGA20"></label><label>نوع تخفیف<select name="type"><option value="percent">درصدی</option><option value="fixed">مبلغ ثابت (تومان)</option></select></label><label>مقدار تخفیف<input name="value" type="number" min="1" required></label><label>حداقل مبلغ خرید (تومان)<input name="minOrder" type="number" min="0" value="0"></label><label>سقف تعداد استفاده (۰ = نامحدود)<input name="usageLimit" type="number" min="0" value="0"></label><label>تاریخ انقضا (شمسی)<input name="expiresAt" class="jalali-date-input" type="text" inputmode="numeric" autocomplete="off" maxlength="10" dir="ltr" placeholder="۱۴۰۵/۰۹/۰۷" aria-describedby="couponExpiryHint"></label><small id="couponExpiryHint" class="coupon-expiry-hint" hidden></small><button class="button button-primary">ذخیره کد</button><p id="couponAdminFeedback" class="form-feedback"></p></form></div><div class="admin-card admin-list-card"><h3>کدهای ثبت‌شده</h3><div id="adminCouponList"></div></div>
      </section>
      <section class="admin-view" data-admin-view="loyalty">
        <div class="admin-card loyalty-admin-card"><h3>تنظیمات باشگاه مشتریان</h3>
          
          <form id="loyaltySettingsForm" class="loyalty-admin-form">
            <label class="loyalty-enabled-field"><input type="checkbox" name="enabled"> فعال‌بودن باشگاه مشتریان</label>
            <label>به ازای هر چند تومان خرید، یک امتیاز؟<input name="earnTomanPerPoint" type="number" min="1" max="100000000" required></label>
            <label>ارزش هر امتیاز به تومان<input name="rewardTomanPerPoint" type="number" min="1" max="1000000" required></label>
            <label>حداقل امتیاز برای تبدیل<input name="minimumRedeemPoints" type="number" min="1" max="1000000" required></label>
            <label>حد خرید سطح نقره‌ای (تومان)<input name="silverThreshold" type="number" min="1" required></label>
            <label>حد خرید سطح طلایی (تومان)<input name="goldThreshold" type="number" min="1" required></label>
            <label>حد خرید سطح پلاتینیوم (تومان)<input name="platinumThreshold" type="number" min="1" required></label>
            <button class="button button-primary" type="submit">ذخیره تنظیمات باشگاه</button><p id="loyaltySettingsFeedback" class="form-feedback" aria-live="polite"></p>
          </form>
        </div>
        <div class="admin-card loyalty-segment-card"><h3>بخش‌بندی مشتریان</h3><div id="loyaltySegments" class="loyalty-segments"></div></div>
        <div class="admin-card loyalty-admin-card"><h3>ساخت کمپین بازاریابی</h3>
          
          <form id="marketingCampaignForm" class="loyalty-admin-form">
            <label>نام کمپین<input name="name" required minlength="2" maxlength="100" placeholder="مثلاً تخفیف ویژه مشتریان طلایی"></label>
            <label>کد تخفیف<input name="code" required maxlength="40" pattern="[A-Za-z0-9_-]{3,40}" dir="ltr" placeholder="GOLD20"></label>
            <label>مخاطب کمپین<select name="audienceTier"><option value="all">همه مشتریان</option><option value="bronze">سطح برنزی</option><option value="silver">سطح نقره‌ای</option><option value="gold">سطح طلایی</option><option value="platinum">سطح پلاتینیوم</option></select></label>
            <label>نوع تخفیف<select name="discountType"><option value="percent">درصدی</option><option value="fixed">مبلغ ثابت (تومان)</option></select></label>
            <label>مقدار تخفیف<input name="discountValue" type="number" min="1" required></label>
            <label>حداقل مبلغ خرید (تومان)<input name="minimumOrder" type="number" min="0" value="0"></label>
            <label>سقف استفاده (۰ = نامحدود)<input name="maxUses" type="number" min="0" value="0"></label>
            <label>تاریخ و ساعت انقضا (اختیاری)<input name="expiresAt" type="datetime-local"></label>
            <button class="button button-primary" type="submit">ساخت کمپین و کد تخفیف</button><p id="marketingCampaignFeedback" class="form-feedback" aria-live="polite"></p>
          </form>
        </div>
        <div class="admin-card admin-list-card"><h3>عملکرد کمپین‌ها</h3><div id="marketingCampaignList"></div></div>
      </section>
      <section class="admin-view" data-admin-view="reviews"><div class="admin-card admin-list-card"><h3>نظرات ثبت‌شده</h3><div id="adminReviews"></div></div></section>
      <section class="admin-view" data-admin-view="reports">
        <div class="admin-card admin-report-card">
          <div class="admin-report-heading"><div><h3>گزارش عملکرد فروشگاه</h3></div><label>بازه گزارش <select id="adminReportRange"><option value="7">۷ روز اخیر</option><option value="30" selected>۳۰ روز اخیر</option><option value="all">تمام مدت</option></select></label></div>
          <div id="adminReportStats" class="admin-report-stats"></div>
          <div class="admin-report-columns"><section><h4>فروش در بازه انتخابی</h4><div id="adminRevenueChart"></div></section><section><h4>محصولات پرفروش</h4><div id="adminTopProducts"></div></section></div>
          <section class="admin-report-status"><h4>وضعیت سفارش‌ها</h4><div id="adminStatusBreakdown"></div></section>
        </div>
      </section>
    </div>
  `;

  originalGrid.replaceWith(shell);
  if (productForm) $("#adminProductFormHost", shell).appendChild(productForm);
  if (orderCard) $("#adminOrderHost", shell).appendChild(orderCard);

  function adminUser() {
    return read("niga-demo-current-user", null);
  }

  function isAdmin() {
    return adminUser()?.role === "ADMIN";
  }

  const adminSectionTitles = {
    overview: "نمای کلی فروشگاه", products: "مدیریت محصولات",
    inventory: "مدیریت انبار", categories: "مدیریت دسته‌بندی‌ها",
    orders: "مدیریت سفارش‌ها", returns: "مرجوعی و تعویض",
    shipping: "روش‌های ارسال", customers: "مشتریان",
    messages: "پیام‌های دریافتی", reports: "گزارش فروش",
    coupons: "کدهای تخفیف", loyalty: "باشگاه مشتریان و بازاریابی",
    reviews: "نظرات مشتریان"
  };

  function setTab(tabName) {
    shell.querySelectorAll("[data-admin-tab]").forEach(button => {
      const active = button.dataset.adminTab === tabName;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    shell.querySelectorAll("[data-admin-view]").forEach(view => {
      view.classList.toggle("active", view.dataset.adminView === tabName);
    });
    const title = $("#adminCurrentSectionTitle", shell);
    if (title) title.textContent = adminSectionTitles[tabName] || "پنل مدیریت";
  }

  const adminMenuOverlay = $("#adminMenuOverlay", shell);
  const adminMenuOpen = $("#adminMenuOpen", shell);
  const adminMenuClose = $("#adminMenuClose", shell);

  function openAdminMenu() {
    if (!adminMenuOverlay || !adminMenuOpen) return;
    adminMenuOverlay.hidden = false;
    document.body.classList.add("admin-menu-open");
    adminMenuOpen.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
      adminMenuOverlay.classList.add("is-open");
      adminMenuClose?.focus();
    });
  }

  function closeAdminMenu(restoreFocus = true) {
    if (!adminMenuOverlay || adminMenuOverlay.hidden) return;
    adminMenuOverlay.classList.remove("is-open");
    document.body.classList.remove("admin-menu-open");
    adminMenuOpen?.setAttribute("aria-expanded", "false");
    window.setTimeout(() => {
      if (!adminMenuOverlay.classList.contains("is-open")) adminMenuOverlay.hidden = true;
    }, 280);
    if (restoreFocus) adminMenuOpen?.focus();
  }

  adminMenuOpen?.addEventListener("click", openAdminMenu);
  adminMenuClose?.addEventListener("click", () => closeAdminMenu());
  adminMenuOverlay?.addEventListener("click", event => {
    if (event.target === adminMenuOverlay) closeAdminMenu();
  });
  shell.addEventListener("keydown", event => {
    if (event.key === "Escape" && adminMenuOverlay?.classList.contains("is-open")) {
      closeAdminMenu();
    }
  });

  function renderStats(products, orders, users, messages) {
    const activeProducts = products.filter(product => product.active !== false);
    const customers = users.filter(user => user.role !== "ADMIN");
    const pending = orders.filter(order => order.status === "PENDING").length;
    const collectedRevenue = orders
      .filter(order => ["PROCESSING","SHIPPED","COMPLETED","PARTIALLY_RETURNED","RETURNED"].includes(order.status) && ["paid","partially_refunded"].includes(order.paymentStatus))
      .reduce((sum, order) => sum + Math.max(0,Number(order.totalToman || 0)-Number(order.refundedAmountToman || 0)), 0);
    $("#adminStats").innerHTML = [
      ["محصولات فعال", number(activeProducts.length), "▦"],
      ["کل سفارش‌ها", number(orders.length), "▤"],
      ["در انتظار تأیید", number(pending), "◷"],
      ["مشتریان", number(customers.length), "♙"],
      ["فروش وصول‌شده", money(collectedRevenue), "◈"]
    ].map(([label, value, icon]) => `
      <article class="admin-stat">
        <span class="admin-stat-icon">${icon}</span>
        <small>${label}</small>
        <strong>${value}</strong>
      </article>
    `).join("");
    $("#adminOverviewText").textContent =
      `در حال حاضر ${number(activeProducts.length)} محصول فعال، ${number(customers.length)} مشتری و ${number(messages.length)} پیام ثبت شده است.`;
  }

  let latestProducts = [];
  let inventoryItems = [];

  function renderProducts(products) {
    const list = $("#adminProductList");
    latestProducts = Array.isArray(products) ? products : [];
    const normalizeSearch = value => String(value ?? "")
      .toLocaleLowerCase("fa")
      .replace(/[يى]/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/\s+/g, " ")
      .trim();
    const allRows = latestProducts.slice().sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    const query = normalizeSearch($("#adminProductSearch")?.value || "");
    const rows = query ? allRows.filter(product => normalizeSearch([
      product.name, product.category, product.slug, product.id, product.description, ...(product.variants || []).flatMap(variant => Object.values(variant.options || {})),
      product.active === false ? "غیرفعال" : "فعال"
    ].join(" ")).includes(query)) : allRows;
    const counter = $("#adminProductSearchCount");
    if (counter) counter.textContent = query ? number(rows.length) + " از " + number(allRows.length) + " محصول" : number(allRows.length) + " محصول";
    if (!rows.length) {
      list.innerHTML = query
        ? '<p class="admin-product-search-empty">محصولی با این مشخصات پیدا نشد.</p>'
        : '<p class="muted">هنوز محصولی ثبت نشده است.</p>';
      return;
    }
    list.innerHTML = `
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>محصول</th><th>دسته‌بندی</th><th>قیمت</th><th>موجودی پایه</th><th>تنوع‌ها</th><th>وضعیت</th><th>عملیات</th></tr></thead>
          <tbody>${rows.map(product => `
            <tr>
              <td><div class="admin-product-cell"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(safeImageUrl(product.imageUrl) || "assets/images/gojo-poster.webp")}" alt="" onerror="this.onerror=null;this.src='assets/images/product-poster-01.svg'"><b>${esc(product.name)}</b></div></td>
              <td>${esc(product.category || "سایر")}</td>
              <td>${Number(product.priceToman) > 0 ? (Number(product.compareAtPrice)>Number(product.priceToman)?`<span class="admin-price-old">${money(product.compareAtPrice)}</span><strong class="admin-price-sale">${money(product.priceToman)}</strong>`:money(product.priceToman)) : "قیمت ثبت نشده"}</td>
              <td>${product.stock == null ? "نامحدود" : number(product.stock)}</td>
              <td>${number((product.variants || []).length)} مورد</td>
              <td><span class="admin-status ${product.active === false ? "inactive" : "active"}">${product.active === false ? "غیرفعال" : "فعال"}</span></td>
              <td class="admin-row-actions">
                <button type="button" data-edit-product="${esc(product.id)}">ویرایش</button>
                <button type="button" data-toggle-product="${esc(product.id)}">${product.active === false ? "فعال‌سازی" : "غیرفعال‌سازی"}</button><button type="button" class="danger" data-delete-product="${esc(product.id)}">حذف کامل</button>
              </td>
            </tr>`).join("")}</tbody>
        </table>
      </div>`;
  }

  function renderUsers(users, orders, walletRows, settings) {
    const customers = users.filter(user => user.role !== "ADMIN");
    const wallets = new Map((walletRows || []).map(wallet => [String(wallet.user_id), wallet]));
    const config = settings || {silver_threshold_toman:2000000,gold_threshold_toman:5000000,platinum_threshold_toman:10000000};
    const tierNames = {bronze:"برنزی",silver:"نقره‌ای",gold:"طلایی",platinum:"پلاتینیوم"};
    const spendByUser = new Map();
    orders.filter(order => ["COMPLETED","PARTIALLY_RETURNED"].includes(order.status) && ["paid","partially_refunded"].includes(order.paymentStatus)).forEach(order => {
      const key = String(order.userEmail || "");
      spendByUser.set(key, (spendByUser.get(key) || 0) + Math.max(0, Number(order.subtotalToman || 0) - Number(order.discountToman || 0) - Number(order.refundedAmountToman || 0)));
    });
    $("#adminUsers").innerHTML = customers.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>نام مشتری</th><th>شماره تماس</th><th>شناسه حساب</th><th>تعداد سفارش‌ها</th><th>سطح باشگاه</th><th>امتیاز قابل استفاده</th><th>خرید واجد شرایط</th></tr></thead><tbody>' +
      customers.map(user => {
        const wallet = wallets.get(String(user.id));
        const spend = spendByUser.get(String(user.id)) || 0;
        const tier = spend >= Number(config.platinum_threshold_toman) ? "platinum" : spend >= Number(config.gold_threshold_toman) ? "gold" : spend >= Number(config.silver_threshold_toman) ? "silver" : "bronze";
        return '<tr><td>' + esc(user.name || "بدون نام") + '</td><td dir="ltr">' + esc(user.phone || "ثبت نشده") + '</td><td dir="ltr"><code title="' + esc(user.id) + '">' + esc(String(user.id).slice(0,8)) + '</code></td><td>' + number(orders.filter(order => String(order.userEmail) === String(user.id)).length) + '</td><td>' + tierNames[tier] + '</td><td>' + number(wallet ? wallet.points_balance : 0) + '</td><td>' + money(spend) + '</td></tr>';
      }).join("") + '</tbody></table></div>' : '<p class="muted">هنوز مشتری‌ای ثبت‌نام نکرده است.</p>';
  }

  function renderLoyaltySettings(settings) {
    const form = $("#loyaltySettingsForm");
    if (!form || !settings) return;
    form.elements.enabled.checked = settings.is_enabled === true;
    form.elements.earnTomanPerPoint.value = Number(settings.toman_per_point) || 10000;
    form.elements.rewardTomanPerPoint.value = Number(settings.reward_toman_per_point) || 100;
    form.elements.minimumRedeemPoints.value = Number(settings.minimum_redeem_points) || 100;
    form.elements.silverThreshold.value = Number(settings.silver_threshold_toman) || 2000000;
    form.elements.goldThreshold.value = Number(settings.gold_threshold_toman) || 5000000;
    form.elements.platinumThreshold.value = Number(settings.platinum_threshold_toman) || 10000000;
  }

  function renderMarketingCampaigns(campaigns, orders, users, settings) {
    const target = $("#marketingCampaignList");
    const segmentBox = $("#loyaltySegments");
    const config = settings || {silver_threshold_toman:2000000,gold_threshold_toman:5000000,platinum_threshold_toman:10000000};
    const spendByUser = new Map();
    orders.filter(order => ["COMPLETED","PARTIALLY_RETURNED"].includes(order.status) && ["paid","partially_refunded"].includes(order.paymentStatus)).forEach(order => {
      const key = String(order.userEmail || "");
      spendByUser.set(key, (spendByUser.get(key) || 0) + Math.max(0, Number(order.subtotalToman || 0) - Number(order.discountToman || 0) - Number(order.refundedAmountToman || 0)));
    });
    const tierNames = {bronze:"برنزی",silver:"نقره‌ای",gold:"طلایی",platinum:"پلاتینیوم"};
    const members = {bronze:[],silver:[],gold:[],platinum:[]};
    users.filter(user => user.role !== "ADMIN").forEach(user => {
      const spend = spendByUser.get(String(user.id)) || 0;
      const tier = spend >= Number(config.platinum_threshold_toman) ? "platinum" :
        spend >= Number(config.gold_threshold_toman) ? "gold" :
        spend >= Number(config.silver_threshold_toman) ? "silver" : "bronze";
      members[tier].push(user);
    });
    if (segmentBox) {
      segmentBox.innerHTML = Object.keys(members).map(key => {
        const customerRows = members[key].map(user =>
          '<li><b>' + esc(user.name || "بدون نام") + '</b><span>' + esc(user.phone || "شماره تماس ثبت نشده") + '</span><code title="' + esc(user.id) + '">' + esc(String(user.id).slice(0,8)) + '</code></li>'
        ).join("");
        return '<article class="loyalty-segment-card"><div class="loyalty-segment-heading"><small>مشتریان سطح ' + tierNames[key] + '</small><b>' + number(members[key].length) + '</b></div>' +
          (customerRows ? '<ul>' + customerRows + '</ul>' : '<p>مشتری‌ای در این سطح نیست.</p>') + '</article>';
      }).join("");
    }
    if (!target) return;
    const rows = (campaigns || []).map(campaign => {
      const coupon = Array.isArray(campaign.coupons) ? campaign.coupons[0] : campaign.coupons;
      if (!coupon) return "";
      const attributed = orders.filter(order => String(order.couponId || "") === String(coupon.id));
      const paidRevenue = attributed.filter(order => ["paid","partially_refunded"].includes(order.paymentStatus) && ["COMPLETED","PARTIALLY_RETURNED"].includes(order.status))
        .reduce((sum, order) => sum + Math.max(0,Number(order.totalToman || 0)-Number(order.refundedAmountToman || 0)), 0);
      const audience = {all:"همه مشتریان",bronze:"برنزی",silver:"نقره‌ای",gold:"طلایی",platinum:"پلاتینیوم"}[campaign.audience_tier] || "همه مشتریان";
      const discount = coupon.discount_type === "percent" ? number(coupon.discount_value) + "٪" : money(coupon.discount_value);
      return '<tr><td>' + esc(campaign.name) + '</td><td>' + audience + '</td><td dir="ltr"><b>' + esc(coupon.code) + '</b><small class="campaign-discount">' + discount + '</small></td><td>' + number(attributed.length) + '</td><td>' + money(paidRevenue) + '</td><td>' + (coupon.is_active ? "فعال" : "غیرفعال") + '</td><td><button type="button" data-campaign-toggle="' + esc(coupon.id) + '" data-active="' + String(!!coupon.is_active) + '">' + (coupon.is_active ? "غیرفعال‌سازی" : "فعال‌سازی") + '</button></td></tr>';
    }).join("");
    target.innerHTML = rows ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>کمپین</th><th>مخاطب</th><th>کد و تخفیف</th><th>سفارش‌های ثبت‌شده</th><th>فروش پرداخت‌شده</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="muted">هنوز کمپینی ثبت نشده است.</p>';
  }

  function renderMessages(messages) {
    const target = $("#adminMessages");
    const rows = messages.slice().sort((a, b) => Number(b.id) - Number(a.id));
    target.innerHTML = rows.length ? rows.map(message => `
      <article class="admin-message">
        <div class="admin-message-head">
          <b>${esc(message.name || "بدون نام")}</b>
          <small dir="ltr">${esc(message.email || "")}</small>
          <button type="button" class="danger" data-delete-message="${esc(message.id)}">حذف پیام</button>
        </div>
        <strong>${esc(message.subject || "بدون موضوع")}</strong>
        <p>${esc(message.message || "")}</p>
      </article>`).join("") : '<p class="muted">پیامی دریافت نشده است.</p>';
  }

  function renderReviews(reviews, products) {
    const target = $("#adminReviews");
    const rows = reviews.slice().sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0));
    target.innerHTML = rows.length ? rows.map(review => {
      const product = products.find(item => String(item.id) === String(review.productId));
      return '<article class="admin-message"><div class="admin-message-head"><b>'+esc(review.name||"مشتری نیگا")+'</b><small>'+esc(product?.name||"محصول حذف‌شده")+'</small><span class="review-stars">'+("★".repeat(Math.max(0,Math.min(5,Number(review.rating)||0))))+'</span></div><div class="review-actions"><button type="button" data-review-approve="'+esc(review.id)+'" data-approved="'+String(!!review.approved)+'">'+(review.approved?"برداشتن تأیید":"تأیید و انتشار")+'</button><button type="button" class="danger" data-delete-review="'+esc(review.id)+'">حذف نظر</button></div><p>'+esc(review.comment||"")+'</p></article>';
    }).join("") : '<p class="muted">هنوز نظری ثبت نشده است.</p>';
  }

  function renderShippingMethods(rows){
 const box=$("#shippingMethodList");if(!box)return;
 box.innerHTML=rows.length?'<div class="admin-category-list">'+rows.map(method=>'<article class="admin-category-row"><div class="admin-category-info"><div><b>'+esc(method.name)+'</b><small class="shipping-method-description">'+money(method.price)+' · '+esc(method.description||"بدون توضیحات")+'</small></div><span class="admin-category-status '+(method.is_active?'active':'inactive')+'">'+(method.is_active?'فعال':'غیرفعال')+'</span></div><div class="admin-category-actions"><button type="button" data-shipping-edit="'+esc(method.id)+'">ویرایش</button><button type="button" data-shipping-toggle="'+esc(method.id)+'" data-active="'+String(method.is_active)+'">'+(method.is_active?'غیرفعال‌کردن':'فعال‌کردن')+'</button><button type="button" class="danger" data-shipping-delete="'+esc(method.id)+'">حذف</button></div></article>').join("")+'</div>':'<p class="muted">هنوز روش ارسالی تعریف نشده است.</p>';
}
function renderReports(products, orders, users) {
    const range = $("#adminReportRange")?.value || "30";
    const now = Date.now();
    const cutoff = range === "all" ? 0 : now - Number(range) * 86400000;
    const inRange = orders.filter(order => {
      const time = Date.parse(order.createdAt || "");
      return Number.isFinite(time) && time >= cutoff && time <= now;
    });
    const validOrders = inRange.filter(order => order.status !== "CANCELLED");
    const paidOrders = validOrders.filter(order => ["PROCESSING","SHIPPED","COMPLETED","PARTIALLY_RETURNED","RETURNED"].includes(order.status) && ["paid","partially_refunded"].includes(order.paymentStatus));
    const revenue = paidOrders.reduce((sum, order) => sum + Math.max(0,(Number(order.totalToman) || 0)-(Number(order.refundedAmountToman) || 0)), 0);
    const quantities = new Map();
    paidOrders.forEach(order => (Array.isArray(order.items) ? order.items : []).forEach(item => {
      const name = String(item.name || "محصول بدون نام");
      quantities.set(name, (quantities.get(name) || 0) + Math.max(0, Number(item.quantity) || 0));
    }));
    const top = [...quantities.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    $("#adminReportStats").innerHTML = [
      ["فروش وصول‌شده", money(revenue)],
      ["سفارش‌های ثبت‌شده", number(inRange.length)],
      ["سفارش‌های پرداخت‌شده", number(paidOrders.length)],
      ["میانگین سفارش پرداخت‌شده", money(paidOrders.length ? Math.round(revenue / paidOrders.length) : 0)]
    ].map(([label, value]) => '<article class="admin-report-stat"><small>'+label+'</small><strong>'+value+'</strong></article>').join("");
    const days = range === "all" ? 14 : Math.min(Number(range), 30);
    const buckets = [];
    for (let offset = days - 1; offset >= 0; offset--) {
      const date = new Date(now - offset * 86400000);
      const key = date.toLocaleDateString("en-CA");
      const total = paidOrders.filter(order => {
        const d = new Date(order.createdAt);
        return Number.isFinite(d.getTime()) && d.toLocaleDateString("en-CA") === key;
      }).reduce((sum, order) => sum + (Number(order.totalToman) || 0), 0);
      buckets.push({label: new Intl.DateTimeFormat("fa-IR", {day:"numeric",month:"short"}).format(date), total});
    }
    const max = Math.max(1, ...buckets.map(bucket => bucket.total));
    $("#adminRevenueChart").innerHTML = buckets.some(bucket => bucket.total)
      ? '<div class="admin-bars">'+buckets.map(bucket => '<div class="admin-bar-item" title="'+esc(bucket.label)+': '+esc(money(bucket.total))+'"><div class="admin-bar-track"><i style="height:'+Math.max(3, bucket.total / max * 100)+'%"></i></div><small>'+esc(bucket.label)+'</small></div>').join("")+'</div>'
      : '<p class="muted">در این بازه پرداختی ثبت نشده است.</p>';
    $("#adminTopProducts").innerHTML = top.length
      ? '<ol class="admin-top-list">'+top.map(([name,qty])=>'<li><span>'+esc(name)+'</span><b>'+number(qty)+' عدد</b></li>').join("")+'</ol>'
      : '<p class="muted">داده‌ای برای نمایش وجود ندارد.</p>';
    const statuses = ["PENDING", "PROCESSING", "SHIPPED", "COMPLETED", "PARTIALLY_RETURNED", "RETURNED", "CANCELLED"];
    const orderRows = statuses.map(status => {
      const count = inRange.filter(order => order.status === status).length;
      return '<div class="admin-status-row"><span>'+statusText(status)+'</span><b>'+number(count)+'</b></div>';
    }).join("");
    const paymentStatuses = [["paid","پرداخت‌شده"],["partially_refunded","بخشی مسترد شده"],["unpaid","پرداخت‌نشده"],["refunded","مستردشده"]];
    const paymentRows = paymentStatuses.map(([status,label]) => {
      const count = validOrders.filter(order => (order.paymentStatus || "unpaid") === status).length;
      return '<div class="admin-status-row"><span>'+label+'</span><b>'+number(count)+'</b></div>';
    }).join("");
    $("#adminStatusBreakdown").innerHTML = orderRows+'<h4>وضعیت پرداخت</h4>'+paymentRows;
  }

function syncProductCategorySelect(categories) {
    const select = document.querySelector('#productAdminForm select[name="category"]');
    if (!select) return;
    const current = select.value;
    const active = categories.filter(item => item.is_active !== false);
    select.innerHTML = active.map(item => '<option value="'+esc(item.name)+'">'+esc(item.name)+'</option>').join("") + categories.filter(item => item.is_active === false).map(item => '<option value="'+esc(item.name)+'" disabled>'+esc(item.name)+' (غیرفعال)</option>').join("");
    if (current && [...select.options].some(option => option.value === current)) select.value = current;
  }

  function renderCategoryManager(categories) {
    const target = $("#adminCategoryList");
    if (!target) return;
    target.innerHTML = categories.length ? '<div class="admin-category-list">'+categories.map(item => `
      <article class="admin-category-row">
        <div class="admin-category-info"><b>${esc(item.name)}</b><span class="admin-category-status ${item.is_active===false?"inactive":"active"}">${item.is_active===false?"غیرفعال":"فعال"}</span></div>
        <div class="admin-category-actions">
          <button type="button" data-category-edit="${esc(item.id)}">ویرایش نام</button>
          <button type="button" data-category-toggle="${esc(item.id)}" data-active="${String(item.is_active!==false)}">${item.is_active===false?"فعال‌سازی":"غیرفعال‌سازی"}</button>
          <button type="button" class="danger" data-category-delete="${esc(item.id)}">حذف</button>
        </div>
      </article>`).join("")+'</div>' : '<p class="muted">هنوز دسته‌بندی‌ای ثبت نشده است.</p>';
  }

  async function refreshCategories() {
    const client = window.nigaSupabase;
    if (!client) throw new Error("اتصال پایگاه داده در دسترس نیست.");
    const {data,error} = await client.from("categories").select("id,name,slug,is_active,sort_order").order("sort_order",{ascending:true}).order("name",{ascending:true});
    if (error) throw error;
    const rows = data || [];
    renderCategoryManager(rows);
    syncProductCategorySelect(rows);
    return rows;
  }

  async function renderReturnRequests(rows) {
    const target=$("#adminReturnRequests");if(!target)return;
    const statusLabels={pending:"در انتظار بررسی",approved:"تأیید شده",rejected:"رد شده",received:"کالا دریافت شده",completed:"تکمیل شده"};
    const cards=await Promise.all((rows||[]).map(async item=>{
      let evidence="";
      if(item.evidence_path){
        const {data,error}=await window.nigaSupabase.storage.from("niga-return-evidence").createSignedUrl(item.evidence_path,300);
        if(!error&&data?.signedUrl)evidence='<a href="'+esc(data.signedUrl)+'" target="_blank" rel="noopener noreferrer">مشاهده تصویر پیوست</a>';
      }
      const product=item.order_items||{},order=item.orders||{};
      const variant=Object.entries(product.variant_options||{}).map(([key,value])=>({color:"رنگ",size:"سایز",model:"مدل"}[key]||key)+": "+value).join("، ");
      const refundSummary=item.refunded_at?'<p class="admin-return-refund">مبلغ مستردشده: <b>'+money(item.refund_amount)+'</b></p>':"";
      return '<article class="admin-return-card" data-return-card="'+esc(item.id)+'"><header><b>سفارش #'+number(order.order_number||0)+' · '+esc(order.customer_name||"مشتری")+'</b><span>'+esc(item.request_type==="exchange"?"تعویض":"مرجوعی")+'</span></header><p><strong>'+esc(product.product_name||"کالا")+'</strong>'+(variant?' · '+esc(variant):"")+' · تعداد: '+number(item.quantity)+'</p>'+refundSummary+'<p>دلیل: '+esc(item.reason)+'</p>'+(item.details?'<p>توضیحات مشتری: '+esc(item.details)+'</p>':"")+(evidence?'<p>'+evidence+'</p>':"")+'<small>ثبت درخواست: '+esc(new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(item.created_at)))+'</small><label>وضعیت درخواست<select data-return-status>'+Object.entries(item.request_type==="return"?{pending:"در انتظار بررسی",approved:"مرجوع شده",rejected:"رد شده"}:statusLabels).map(([value,label])=>'<option value="'+value+'" '+(item.status===value?"selected":"")+'>'+label+'</option>').join("")+'</select></label><label>پاسخ مدیر<textarea data-return-note rows="2" maxlength="1000" placeholder="توضیح برای مشتری">'+esc(item.admin_note||"")+'</textarea></label><button type="button" class="button button-primary" data-return-save="'+esc(item.id)+'">ذخیره وضعیت و پاسخ</button></article>';
    }));
    target.innerHTML=cards.length?cards.join(""):'<p class="muted">هنوز درخواست مرجوعی یا تعویضی ثبت نشده است.</p>';
  }

  function normalizeInventorySearch(value) {
    return String(value ?? "").toLocaleLowerCase("fa")
      .replace(/[يى]/g,"ی").replace(/ك/g,"ک")
      .replace(/[۰-۹]/g,digit=>String(digit.charCodeAt(0)-1776))
      .replace(/[٠-٩]/g,digit=>String(digit.charCodeAt(0)-1632))
      .replace(/[\u200c\u200f]/g," ").replace(/\s+/g," ").trim();
  }

  function formatInventoryOptions(options) {
    return Object.entries(options||{}).map(([key,value])=>({
      color:"رنگ",size:"سایز",model:"مدل"
    }[key]||key)+": "+value).join(" · ");
  }

  function inventorySearchText(item) {
    return normalizeInventorySearch([
      item.name,item.sku,item.id,String(item.id||"").slice(0,8),
      item.productId,formatInventoryOptions(item.options),
      ...Object.entries(item.options||{}).flatMap(([key,value])=>[key,value])
    ].join(" "));
  }

  function inventorySearchMatches(item,query) {
    const tokens=normalizeInventorySearch(query).split(" ").filter(Boolean);
    if(!tokens.length)return true;
    const haystack=inventorySearchText(item);
    return tokens.every(token=>haystack.includes(token));
  }

  function renderInventoryPicker() {
    const select=$("#inventoryItemSelect"),search=$("#inventoryItemSearch");
    if(!select)return;
    const previous=select.value;
    const selected=inventoryItems.find(item=>item.itemType+":"+item.id===previous);
    const query=search?.value||"";
    const matches=inventoryItems.filter(item=>inventorySearchMatches(item,query));
    const stockText=item=>item.stock===null?"نامحدود":number(item.stock);
    const optionLabel=item=>{
      const details=item.itemType==="variant"?formatInventoryOptions(item.options):"محصول اصلی";
      return [item.name,details,item.sku?"SKU: "+item.sku:"",
        "موجودی: "+stockText(item),item.active?"فعال":"غیرفعال"].filter(Boolean).join(" · ");
    };
    const selectedOutsideSearch=selected&&!matches.some(item=>item.itemType+":"+item.id===previous);
    select.innerHTML='<option value="">انتخاب کالا یا تنوع</option>'
      +(selectedOutsideSearch?'<option value="'+esc(previous)+'">گزینه انتخاب‌شده (خارج از نتایج): '+esc(optionLabel(selected))+'</option>':"")
      +(matches.length?matches.map(item=>'<option value="'+item.itemType+':'+esc(item.id)+'">'+esc(optionLabel(item))+'</option>').join("")
        :'<option value="" disabled>کالایی با این مشخصات پیدا نشد</option>');
    if(selected)select.value=previous;
    const counter=$("#inventoryItemSearchCount");
    if(counter)counter.textContent=number(matches.length)+" از "+number(inventoryItems.length)+" مورد";
    const preview=$("#inventorySelectedItem");
    if(preview){
      if(!selected)preview.textContent="";
      else{
        const details=selected.itemType==="variant"?formatInventoryOptions(selected.options):"محصول اصلی";
        preview.innerHTML='<strong>'+esc(selected.name)+'</strong>'
          +'<span>'+esc(details)+(selected.sku?' · SKU: '+esc(selected.sku):"")+'</span>'
          +'<small>موجودی فعلی: '+esc(stockText(selected))+' · حد هشدار: '+number(selected.threshold)+' · '+(selected.active?"فعال":"غیرفعال")+'</small>';
      }
    }
  }

  function filterInventoryStockRows() {
    const host=$("#inventoryStockList");
    if(!host)return;
    const tokens=normalizeInventorySearch($("#inventoryStockSearch")?.value||"").split(" ").filter(Boolean);
    const rows=[...host.querySelectorAll("tbody tr[data-inventory-stock-search]")];
    let visible=0;
    rows.forEach(row=>{
      const haystack=normalizeInventorySearch(row.dataset.inventoryStockSearch||"");
      const matches=tokens.every(token=>haystack.includes(token));
      row.style.display=matches?"":"none";
      if(matches)visible++;
    });
    const emptyRow=host.querySelector(".inventory-search-empty-row");
    if(emptyRow)emptyRow.style.display=visible?"none":"";
    const counter=$("#inventoryStockSearchCount");
    if(counter)counter.textContent=number(visible)+" از "+number(rows.length)+" قلم";
  }

  function renderInventory(productRows,variantRows,movementRows) {
    const variantProducts=new Set((variantRows||[]).filter(item=>item.is_active).map(item=>String(item.product_id)));
    const baseItems=(productRows||[]).filter(item=>!variantProducts.has(String(item.id))).map(item=>({
      itemType:"product",id:item.id,name:item.name,options:{},sku:"",
      stock:item.stock===null?null:Number(item.stock)||0,
      threshold:Number(item.low_stock_threshold??5),active:item.is_active!==false
    }));
    const variantItems=(variantRows||[]).map(item=>({
      itemType:"variant",id:item.id,productId:item.product_id,
      name:item.products?.name||"محصول حذف‌شده",sku:item.sku||"",options:item.options||{},
      stock:item.stock===null?null:Number(item.stock)||0,
      threshold:Number(item.low_stock_threshold??5),active:item.is_active!==false
    }));
    inventoryItems=[...baseItems,...variantItems].sort((a,b)=>
      String(a.name).localeCompare(String(b.name),"fa")||String(a.sku||"").localeCompare(String(b.sku||""))
    );
    const stockText=item=>item.stock===null?"نامحدود":number(item.stock);
    const low=inventoryItems.filter(item=>item.stock!==null&&item.stock<=item.threshold);
    const total=inventoryItems.reduce((sum,item)=>sum+(item.stock===null?0:Number(item.stock)||0),0);
    const summary=$("#inventorySummary");
    if(summary)summary.innerHTML=[
      ["اقلام تحت کنترل",number(inventoryItems.filter(item=>item.stock!==null).length)],
      ["جمع موجودی قابل‌شمارش",number(total)],
      ["نیازمند شارژ",number(low.length)]
    ].map(([label,value])=>'<article><small>'+label+'</small><b>'+value+'</b></article>').join("");
    renderInventoryPicker();
    const lowHost=$("#inventoryLowStock");
    if(lowHost)lowHost.innerHTML=low.length?'<div class="inventory-low-list">'+low.map(item=>'<div><span><b>'+esc(item.name)+'</b><small>'+(item.itemType==="variant"?esc(formatInventoryOptions(item.options)):"محصول اصلی")+'</small></span><strong>'+number(item.stock)+' / حد هشدار '+number(item.threshold)+'</strong></div>').join("")+'</div>':'<p class="muted">در حال حاضر کالایی به حد هشدار نرسیده است.</p>';
    const stockHost=$("#inventoryStockList");
    if(stockHost)stockHost.innerHTML=inventoryItems.length?'<div class="admin-table-wrap"><table class="admin-table inventory-table"><thead><tr><th>کالا</th><th>نوع</th><th>موجودی</th><th>حد هشدار</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>'+inventoryItems.map(item=>{
      const isLow=item.stock!==null&&item.stock<=item.threshold;
      return '<tr data-inventory-stock-search="'+esc(inventorySearchText(item))+'"><td><b>'+esc(item.name)+'</b><small class="inventory-variant-label">'+(item.itemType==="variant"?esc(formatInventoryOptions(item.options)):"محصول اصلی")+(item.sku?" · SKU: "+esc(item.sku):"")+'</small></td><td>'+(item.itemType==="variant"?"تنوع":"محصول")+'</td><td><strong>'+esc(stockText(item))+'</strong></td><td><input class="inventory-threshold-input" type="number" min="0" max="1000000" step="1" value="'+String(item.threshold)+'" data-stock-threshold-input="'+item.itemType+':'+esc(item.id)+'" aria-label="حد هشدار '+esc(item.name)+'"></td><td><span class="admin-status '+(isLow?"inactive":item.active?"active":"inactive")+'">'+(item.stock===null?"نامحدود":isLow?"کمبود موجودی":item.active?"موجود":"غیرفعال")+'</span></td><td><button type="button" data-save-stock-threshold="'+item.itemType+':'+esc(item.id)+'">ذخیره حد هشدار</button></td></tr>';
    }).join("")+'<tr class="inventory-search-empty-row"><td colspan="6">کالایی با این مشخصات پیدا نشد.</td></tr></tbody></table></div>':'<p class="muted">موردی برای مدیریت موجودی وجود ندارد.</p>';
    filterInventoryStockRows();
    const historyHost=$("#inventoryMovementHistory");
    const movementLabels={opening:"موجودی اولیه",sale:"فروش آنلاین",inbound:"ورود به انبار",outbound:"خروج از انبار",adjustment:"اصلاح موجودی",return:"مرجوعی",exchange:"تعویض"};
    if(historyHost)historyHost.innerHTML=(movementRows||[]).length?'<div class="admin-table-wrap"><table class="admin-table inventory-history-table"><thead><tr><th>زمان</th><th>کالا</th><th>نوع گردش</th><th>تغییر</th><th>موجودی قبل / بعد</th><th>دلیل</th><th>توضیحات</th></tr></thead><tbody>'+movementRows.map(row=>{
      const variant=formatInventoryOptions(row.variant_options),delta=Number(row.quantity_delta)||0;
      return '<tr><td>'+esc(new Intl.DateTimeFormat("fa-IR",{dateStyle:"short",timeStyle:"short"}).format(new Date(row.created_at)))+'</td><td><b>'+esc(row.item_name)+'</b><small class="inventory-variant-label">'+(variant?esc(variant):row.item_type==="product"?"محصول اصلی":"تنوع")+'</small></td><td>'+esc(movementLabels[row.movement_type]||row.movement_type)+'</td><td class="'+(delta>0?"inventory-positive":delta<0?"inventory-negative":"")+'">'+(delta>0?"+":"")+number(delta)+'</td><td>'+number(row.stock_before)+' ← '+number(row.stock_after)+'</td><td>'+esc(row.reason)+'</td><td>'+esc(row.note||"—")+'</td></tr>';
    }).join("")+'</tbody></table></div>':'<p class="muted">هنوز گردش موجودی ثبت نشده است.</p>';
  }

  function renderRecentOrders(orders) {
    const target = $("#adminRecentOrders");
    const recent = orders.slice().sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 5);
    target.innerHTML = recent.length ? recent.map(order => `
      <div class="admin-recent-order">
        <div><b>سفارش #${number(order.id)}</b><small>${esc(order.customerName || "بدون نام")} · ${money(order.totalToman)}</small></div>
        <span class="admin-status ${esc((order.status || "PENDING").toLowerCase())}">${esc(statusText(order.status))}</span>
      </div>`).join("") : '<p class="muted">هنوز سفارشی ثبت نشده است.</p>';
  }

  let renderSequence = 0;
  async function render() {
    const permitted = isAdmin();
    if (navLink) navLink.hidden = !permitted;
    if (!permitted || section.hidden) return;
    const sequence = ++renderSequence;
    const products = read("niga-demo-products", []);
    const orders = read("niga-demo-orders", []);
    let users = [], messages = [], reviews = [], categoryRows = [], shippingRows = [], returnRows = [], inventoryProductRows = [], inventoryVariantRows = [], inventoryMovementRows = [], loyaltyWalletRows = [], loyaltySettingsRow = null, marketingCampaignRows = [], loyaltyOrderRows = [];
    const client = window.nigaSupabase;
    if (client) {
      try {
        const [profileResult,messageResult,reviewResult,categoryResult,shippingResult,returnResult,inventoryProductsResult,inventoryVariantsResult,inventoryMovementsResult,loyaltyWalletResult,loyaltySettingsResult,marketingCampaignResult,loyaltyOrdersResult] = await Promise.all([
          client.from("profiles").select("id,full_name,phone,role,created_at").order("created_at",{ascending:false}),
          client.from("support_messages").select("id,user_id,customer_name,customer_email,subject,message,status,created_at").order("created_at",{ascending:false}),
          client.from("reviews").select("id,product_id,user_id,rating,comment,is_approved,created_at").order("created_at",{ascending:false}),
          client.from("categories").select("id,name,slug,is_active,sort_order").order("sort_order",{ascending:true}).order("name",{ascending:true}),
          client.from("shipping_methods").select("id,name,price,description,tracking_url_template,is_active,sort_order").order("sort_order").order("name"),
          client.from("return_requests").select("id,order_id,order_item_id,user_id,request_type,quantity,reason,details,status,admin_note,evidence_path,refund_amount,refunded_at,created_at,orders(order_number,customer_name,customer_phone),order_items(product_name,variant_options,unit_price)").order("created_at",{ascending:false}),
          client.from("products").select("id,name,stock,is_active,low_stock_threshold").order("name",{ascending:true}),
          client.from("product_variants").select("id,product_id,sku,options,stock,is_active,low_stock_threshold,products(name)").order("created_at",{ascending:false}),
          client.from("inventory_movements").select("id,item_type,item_name,variant_options,movement_type,quantity_delta,stock_before,stock_after,reason,note,order_id,created_at").order("created_at",{ascending:false}).limit(50),
          client.from("loyalty_wallets").select("user_id,points_balance,lifetime_earned"),
          client.from("loyalty_settings").select("id,is_enabled,toman_per_point,reward_toman_per_point,minimum_redeem_points,silver_threshold_toman,gold_threshold_toman,platinum_threshold_toman").eq("id",1).single(),
          client.from("marketing_campaigns").select("id,name,audience_tier,created_at,coupons(id,code,discount_type,discount_value,minimum_order,max_uses,used_count,expires_at,is_active)").order("created_at",{ascending:false}),
          client.from("orders").select("id,user_id,order_number,status,payment_status,subtotal,discount_amount,total,refunded_amount,coupon_id,created_at,order_items(product_name,quantity)").not("user_id","is",null)
        ]);
        if (profileResult.error) throw profileResult.error;
        if (messageResult.error) throw messageResult.error;
        if (reviewResult.error) throw reviewResult.error;
        if (categoryResult.error) throw categoryResult.error;
        if (shippingResult.error) throw shippingResult.error;
        if (returnResult.error) throw returnResult.error;
        if (inventoryProductsResult.error) throw inventoryProductsResult.error;
        if (inventoryVariantsResult.error) throw inventoryVariantsResult.error;
        if (inventoryMovementsResult.error) throw inventoryMovementsResult.error;
        if (loyaltyWalletResult.error) throw loyaltyWalletResult.error;
        if (loyaltySettingsResult.error) throw loyaltySettingsResult.error;
        if (marketingCampaignResult.error) throw marketingCampaignResult.error;
        if (loyaltyOrdersResult.error) throw loyaltyOrdersResult.error;
        categoryRows = categoryResult.data || [];
        shippingRows = shippingResult.data || [];
        returnRows = returnResult.data || [];
        inventoryProductRows = inventoryProductsResult.data || [];
        inventoryVariantRows = inventoryVariantsResult.data || [];
        inventoryMovementRows = inventoryMovementsResult.data || [];
        loyaltyWalletRows = loyaltyWalletResult.data || [];
        loyaltySettingsRow = loyaltySettingsResult.data || null;
        marketingCampaignRows = marketingCampaignResult.data || [];
        loyaltyOrderRows = loyaltyOrdersResult.data || [];
        users = (profileResult.data||[]).map(u=>({id:u.id,name:u.full_name||"مشتری",email:u.id,phone:u.phone,role:u.role==="admin"?"ADMIN":"CUSTOMER"}));
        messages = (messageResult.data||[]).map(m=>({id:m.id,name:m.customer_name,email:m.customer_email,subject:m.subject,message:m.message,createdAt:m.created_at,status:m.status}));
        reviews = (reviewResult.data||[]).map(r=>({id:r.id,productId:r.product_id,userEmail:r.user_id,name:"مشتری · "+String(r.user_id).slice(0,8),rating:r.rating,comment:r.comment,approved:r.is_approved,createdAt:new Date(r.created_at).getTime()}));
      } catch(error) {
        console.error("Admin data load:",error);
        const box=$("#adminOverviewText");if(box)box.textContent="بارگذاری برخی اطلاعات آنلاین ناموفق بود: "+(error.message||"خطای ارتباط");
        return;
      }
    }
    if (sequence !== renderSequence) return;
    const mapOrderStatus = status => ({
      pending:"PENDING",confirmed:"PROCESSING",processing:"PROCESSING",
      shipped:"SHIPPED",delivered:"COMPLETED",partially_returned:"PARTIALLY_RETURNED",returned:"RETURNED",cancelled:"CANCELLED"
    })[status] || "PENDING";
    const reliableLoyaltyOrders = loyaltyOrderRows.map(order => ({
      userEmail:order.user_id,
      status:mapOrderStatus(order.status),
      paymentStatus:order.payment_status || "unpaid",
      subtotalToman:Number(order.subtotal) || 0,
      discountToman:Number(order.discount_amount) || 0,
      totalToman:Number(order.total) || 0,
      refundedAmountToman:Number(order.refunded_amount) || 0,
      couponId:order.coupon_id || null
    }));
    const reliableReportOrders = loyaltyOrderRows.map(order => ({
      id:Number(order.order_number) || 0,
      userEmail:order.user_id,
      status:mapOrderStatus(order.status),
      paymentStatus:order.payment_status || "unpaid",
      subtotalToman:Number(order.subtotal) || 0,
      discountToman:Number(order.discount_amount) || 0,
      totalToman:Number(order.total) || 0,
      refundedAmountToman:Number(order.refunded_amount) || 0,
      createdAt:order.created_at,
      items:(order.order_items || []).map(item => ({
        name:item.product_name || "محصول بدون نام",
        quantity:Number(item.quantity) || 0
      }))
    }));
    renderStats(products, reliableReportOrders, users, messages);
    renderProducts(products);
    renderUsers(users, reliableLoyaltyOrders, loyaltyWalletRows, loyaltySettingsRow);
    renderLoyaltySettings(loyaltySettingsRow);
    renderMarketingCampaigns(marketingCampaignRows, reliableLoyaltyOrders, users, loyaltySettingsRow);
    renderMessages(messages);
    renderReviews(reviews, products);
    renderCategoryManager(categoryRows);
    syncProductCategorySelect(categoryRows);
    renderRecentOrders(orders);
    renderReports(products, reliableReportOrders, users);
    renderShippingMethods(shippingRows);
    await renderReturnRequests(returnRows);
    renderInventory(inventoryProductRows,inventoryVariantRows,inventoryMovementRows);
  }

  shell.addEventListener("submit", async event => {
    if (event.target.id === "loyaltySettingsForm") {
      event.preventDefault();
      if (!isAdmin() || !window.nigaSupabase) return;
      const form = event.target, data = new FormData(form), feedback = $("#loyaltySettingsFeedback");
      const values = {
        is_enabled: form.elements.enabled.checked,
        toman_per_point: Number(data.get("earnTomanPerPoint")),
        reward_toman_per_point: Number(data.get("rewardTomanPerPoint")),
        minimum_redeem_points: Number(data.get("minimumRedeemPoints")),
        silver_threshold_toman: Number(data.get("silverThreshold")),
        gold_threshold_toman: Number(data.get("goldThreshold")),
        platinum_threshold_toman: Number(data.get("platinumThreshold"))
      };
      if (!Number.isSafeInteger(values.toman_per_point) || values.toman_per_point < 1 ||
          !Number.isSafeInteger(values.reward_toman_per_point) || values.reward_toman_per_point < 1 ||
          !Number.isSafeInteger(values.minimum_redeem_points) || values.minimum_redeem_points < 1 ||
          !Number.isFinite(values.silver_threshold_toman) || values.silver_threshold_toman <= 0 ||
          !(values.gold_threshold_toman > values.silver_threshold_toman) ||
          !(values.platinum_threshold_toman > values.gold_threshold_toman)) {
        feedback.textContent = "مقادیر معتبر نیستند؛ آستانه‌های سطح باید به ترتیب صعودی باشند.";
        return;
      }
      const button = form.querySelector('button[type="submit"]');
      if (button) button.disabled = true;
      feedback.textContent = "در حال ذخیره تنظیمات...";
      try {
        const {error} = await window.nigaSupabase.from("loyalty_settings").update(values).eq("id", 1);
        if (error) throw error;
        feedback.textContent = "تنظیمات باشگاه مشتریان ذخیره شد.";
        await render();
      } catch (error) {
        feedback.textContent = error.message || "ذخیره تنظیمات ناموفق بود.";
      } finally { if (button) button.disabled = false; }
      return;
    }
    if (event.target.id !== "marketingCampaignForm") return;
    event.preventDefault();
    if (!isAdmin() || !window.nigaSupabase) return;
    const form = event.target, data = new FormData(form), feedback = $("#marketingCampaignFeedback");
    const name = String(data.get("name") || "").trim();
    const code = String(data.get("code") || "").trim().toUpperCase();
    const audienceTier = String(data.get("audienceTier") || "all");
    const discountType = String(data.get("discountType") || "percent");
    const discountValue = Number(data.get("discountValue"));
    const minimumOrder = Number(data.get("minimumOrder") || 0);
    const maxUsesNumber = Number(data.get("maxUses") || 0);
    const expiryText = String(data.get("expiresAt") || "").trim();
    if (name.length < 2 || name.length > 100 || !/^[A-Z0-9_-]{3,40}$/.test(code) ||
        !["all","bronze","silver","gold","platinum"].includes(audienceTier) ||
        !["percent","fixed"].includes(discountType) || !Number.isFinite(discountValue) ||
        discountValue <= 0 || (discountType === "percent" && discountValue > 100) ||
        !Number.isFinite(minimumOrder) || minimumOrder < 0 ||
        !Number.isInteger(maxUsesNumber) || maxUsesNumber < 0) {
      feedback.textContent = "اطلاعات کمپین معتبر نیست؛ درصد تخفیف حداکثر ۱۰۰ است.";
      return;
    }
    let expiresAt = null;
    if (expiryText) {
      const expiryDate = new Date(expiryText);
      if (Number.isNaN(expiryDate.getTime()) || expiryDate.getTime() <= Date.now()) {
        feedback.textContent = "تاریخ انقضا باید در آینده باشد.";
        return;
      }
      expiresAt = expiryDate.toISOString();
    }
    const button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    feedback.textContent = "در حال ساخت کمپین و کد تخفیف...";
    try {
      const {data:result,error} = await window.nigaSupabase.rpc("create_marketing_campaign", {
        p_name:name,p_code:code,p_audience_tier:audienceTier,p_discount_type:discountType,
        p_discount_value:discountValue,p_minimum_order:minimumOrder,
        p_max_uses:maxUsesNumber || null,p_expires_at:expiresAt
      });
      if (error) throw error;
      form.reset();
      feedback.textContent = "کمپین «" + name + "» با کد " + (result && result.code ? result.code : code) + " ساخته شد.";
      await render();
    } catch (error) {
      feedback.textContent = error.message || "ساخت کمپین انجام نشد.";
    } finally { if (button) button.disabled = false; }
  });

  shell.addEventListener("submit",async event=>{
    if(event.target.id!=="inventoryMovementForm")return;
    event.preventDefault();
    if(!isAdmin())return;
    const form=event.target,feedback=$("#inventoryMovementFeedback"),button=form.querySelector('button[type="submit"]');
    const data=new FormData(form),selection=String(data.get("item")||"").split(":"),movementType=String(data.get("movementType")||""),quantity=Number(data.get("quantity")),reason=String(data.get("reason")||"").trim(),note=String(data.get("note")||"").trim();
    if(selection.length!==2||!["product","variant"].includes(selection[0])||!selection[1]){feedback.textContent="ابتدا کالا را انتخاب کن.";return;}
    if(!Number.isInteger(quantity)||quantity<0||quantity>1000000||(movementType!=="adjustment"&&quantity<1)){feedback.textContent="تعداد واردشده معتبر نیست.";return;}
    if(reason.length<3||note.length>1000){feedback.textContent="دلیل یا توضیحات معتبر نیست.";return;}
    button.disabled=true;feedback.textContent="در حال ثبت گردش موجودی...";
    try{
      const {data:result,error}=await window.nigaSupabase.rpc("adjust_inventory",{p_item_type:selection[0],p_item_id:selection[1],p_movement_type:movementType,p_quantity:quantity,p_reason:reason,p_note:note||null});
      if(error)throw error;
      const row=Array.isArray(result)?result[0]:result;
      if(!row)throw new Error("پاسخ ثبت موجودی از پایگاه داده دریافت نشد.");
      feedback.textContent="موجودی با موفقیت ثبت شد: "+number(row.stock_before)+" ← "+number(row.stock_after);
      form.elements.note.value="";
      await render();
    }catch(error){feedback.textContent=error.message||"ثبت گردش موجودی ناموفق بود.";}
    finally{button.disabled=false;}
  });

  shell.addEventListener("submit",async event=>{
 if(event.target.id!=="shippingMethodForm")return;event.preventDefault();if(!isAdmin())return;
 const form=event.target,feedback=$("#shippingMethodFeedback"),data=new FormData(form),name=String(data.get("name")||"").trim(),description=String(data.get("description")||"").trim(),rawTemplate=String(data.get("trackingUrlTemplate")||"").trim(),price=Number(data.get("price"));
 if(name.length<2||name.length>80||!Number.isFinite(price)||price<0||price>1000000000){feedback.textContent="نام یا هزینه ارسال معتبر نیست.";return;}
 if(rawTemplate){try{const u=new URL(rawTemplate.replace("{code}","TEST"));if(!["http:","https:"].includes(u.protocol))throw new Error();}catch(_error){feedback.textContent="الگوی لینک باید URL معتبر HTTP یا HTTPS باشد.";return;}}
 const button=form.querySelector('button[type="submit"]');button.disabled=true;feedback.textContent="در حال ذخیره...";
 try{const {error}=await window.nigaSupabase.from("shipping_methods").insert({name,price,description:description||null,tracking_url_template:rawTemplate||null});if(error)throw error;form.reset();feedback.textContent="روش ارسال ذخیره شد.";await render();}
 catch(error){feedback.textContent=error.message||"ذخیره روش ارسال ناموفق بود.";}finally{button.disabled=false;}
});
shell.addEventListener("input", event => {
    if (event.target.id === "adminProductSearch") renderProducts(latestProducts);
    if (event.target.id === "inventoryItemSearch") renderInventoryPicker();
    if (event.target.id === "inventoryStockSearch") filterInventoryStockRows();
  });

  shell.addEventListener("click", async event => {
    const tab = event.target.closest("[data-admin-tab]");
    if (tab) {
      setTab(tab.dataset.adminTab);
      closeAdminMenu();
      render();
      return;
    }
    const campaignToggle = event.target.closest("[data-campaign-toggle]");
    if (campaignToggle && isAdmin()) {
      campaignToggle.disabled = true;
      (async () => {
        try {
          const {error} = await window.nigaSupabase.from("coupons").update({is_active:campaignToggle.dataset.active !== "true"}).eq("id", campaignToggle.dataset.campaignToggle);
          if (error) throw error;
          await render();
        } catch (error) {
          alert("تغییر وضعیت کمپین انجام نشد: " + (error.message || "خطای سرور"));
          campaignToggle.disabled = false;
        }
      })();
      return;
    }
    const categoryEdit = event.target.closest("[data-category-edit]");
    if (categoryEdit && isAdmin()) {
      const current = categoryEdit.closest(".admin-category-row")?.querySelector(".admin-category-info b")?.textContent || "";
      const name = prompt("نام جدید دسته‌بندی را وارد کن:", current);
      if (name === null) return;
      const clean = name.trim();
      if (clean.length < 2 || clean.length > 60) { alert("نام دسته‌بندی باید بین ۲ تا ۶۰ نویسه باشد."); return; }
      (async()=>{try{
        const {error}=await window.nigaSupabase.from("categories").update({name:clean}).eq("id",categoryEdit.dataset.categoryEdit);
        if(error)throw error;
        await window.nigaReloadCatalog?.();
        await render();
      }catch(error){alert("ویرایش دسته‌بندی انجام نشد: "+(error.message||"خطای سرور"));}})();
      return;
    }
    const categoryToggle = event.target.closest("[data-category-toggle]");
    if (categoryToggle && isAdmin()) {
      categoryToggle.disabled=true;
      (async()=>{try{
        const {error}=await window.nigaSupabase.from("categories").update({is_active:categoryToggle.dataset.active!=="true"}).eq("id",categoryToggle.dataset.categoryToggle);
        if(error)throw error;
        await window.nigaReloadCatalog?.();
        await render();
      }catch(error){alert("تغییر وضعیت دسته‌بندی انجام نشد: "+(error.message||"خطای سرور"));categoryToggle.disabled=false;}})();
      return;
    }
    const categoryDelete = event.target.closest("[data-category-delete]");
    if (categoryDelete && isAdmin()) {
      if(!confirm("این دسته‌بندی حذف شود؟ اگر محصولی به آن وابسته باشد، باید ابتدا دسته‌بندی را غیرفعال کنی."))return;
      categoryDelete.disabled=true;
      (async()=>{try{
        const {count,error:countError}=await window.nigaSupabase.from("products").select("id",{count:"exact",head:true}).eq("category_id",categoryDelete.dataset.categoryDelete);
        if(countError)throw countError;
        if(count>0){alert("این دسته‌بندی به "+count+" محصول متصل است. برای جلوگیری از خراب‌شدن محصولات، آن را غیرفعال کن.");categoryDelete.disabled=false;return;}
        const {error}=await window.nigaSupabase.from("categories").delete().eq("id",categoryDelete.dataset.categoryDelete);
        if(error)throw error;
        await window.nigaReloadCatalog?.();
        await render();
      }catch(error){alert("حذف دسته‌بندی انجام نشد: "+(error.message||"خطای سرور"));categoryDelete.disabled=false;}})();
      return;
    }

    const shippingEdit=event.target.closest("[data-shipping-edit]");
    if(shippingEdit&&isAdmin()){const methodId=shippingEdit.dataset.shippingEdit;(async()=>{try{
      const {data,error}=await window.nigaSupabase.from("shipping_methods").select("id,name,price,description,tracking_url_template").eq("id",methodId).single();if(error)throw error;
      const name=prompt("نام روش ارسال:",data.name);if(name===null)return;const price=prompt("هزینه ارسال به تومان:",String(data.price));if(price===null)return;
      const description=prompt("توضیحات برای مشتری:",data.description||"");if(description===null)return;
      const tracking_url_template=prompt("الگوی لینک رهگیری (متغیر {code} جایگزین کد می‌شود):",data.tracking_url_template||"");if(tracking_url_template===null)return;
      const normalizedTemplate=tracking_url_template.trim();
      if(normalizedTemplate.length>1000)throw new Error("الگوی لینک رهگیری نباید بیشتر از ۱۰۰۰ نویسه باشد.");
      if(normalizedTemplate){try{const parsedTemplate=new URL(normalizedTemplate.replace("{code}","TEST"));if(!["http:","https:"].includes(parsedTemplate.protocol))throw new Error();}catch(_error){throw new Error("الگوی لینک باید URL معتبر HTTP یا HTTPS باشد.");}}
      const numeric=Number(price);if(name.trim().length<2||!Number.isFinite(numeric)||numeric<0)throw new Error("نام یا هزینه معتبر نیست.");
      const {error:updateError}=await window.nigaSupabase.from("shipping_methods").update({name:name.trim(),price:numeric,description:description.trim()||null,tracking_url_template:normalizedTemplate||null}).eq("id",methodId);if(updateError)throw updateError;await render();
    }catch(error){alert("ویرایش روش ارسال ناموفق بود: "+(error.message||"خطای سرور"));}})();return;}
    const shippingToggle=event.target.closest("[data-shipping-toggle]");
    if(shippingToggle&&isAdmin()){const {error}=await window.nigaSupabase.from("shipping_methods").update({is_active:shippingToggle.dataset.active!=="true"}).eq("id",shippingToggle.dataset.shippingToggle);if(error)alert(error.message);await render();return;}
    const shippingDelete=event.target.closest("[data-shipping-delete]");
    if(shippingDelete&&isAdmin()){if(!confirm("این روش ارسال حذف شود؟ سفارش‌های قبلی اطلاعات روش انتخاب‌شده را حفظ می‌کنند."))return;const {error}=await window.nigaSupabase.from("shipping_methods").delete().eq("id",shippingDelete.dataset.shippingDelete);if(error)alert("حذف نشد: "+error.message);await render();return;}
    const saveThreshold=event.target.closest("[data-save-stock-threshold]");
    if(saveThreshold&&isAdmin()){
      const key=saveThreshold.dataset.saveStockThreshold,parts=key.split(":"),input=shell.querySelector('[data-stock-threshold-input="'+key+'"]'),threshold=Number(input?.value);
      if(parts.length!==2||!["product","variant"].includes(parts[0])||!Number.isInteger(threshold)||threshold<0||threshold>1000000){alert("حد هشدار باید عدد صحیح بین صفر تا یک میلیون باشد.");return;}
      saveThreshold.disabled=true;
      try{
        const table=parts[0]==="product"?"products":"product_variants";
        const {data,error}=await window.nigaSupabase.from(table).update({low_stock_threshold:threshold}).eq("id",parts[1]).select("id").single();
        if(error)throw error;if(!data)throw new Error("کالا پیدا نشد یا اجازه ویرایش وجود ندارد.");
        await render();
      }catch(error){alert("ذخیره حد هشدار انجام نشد: "+(error.message||"خطای سرور"));saveThreshold.disabled=false;}
      return;
    }
    const saveReturn=event.target.closest("[data-return-save]");
    if(saveReturn&&isAdmin()){
      const card=saveReturn.closest("[data-return-card]"),status=card?.querySelector("[data-return-status]")?.value,note=String(card?.querySelector("[data-return-note]")?.value||"").trim();
      if(!["pending","approved","rejected","received","completed"].includes(status)||note.length>1000){alert("وضعیت یا پاسخ مدیر معتبر نیست.");return;}
      saveReturn.disabled=true;
      try{
        const {data,error}=await window.nigaSupabase.from("return_requests").update({status,admin_note:note||null}).eq("id",saveReturn.dataset.returnSave).select("id").single();
        if(error)throw error;if(!data)throw new Error("درخواست پیدا نشد یا دسترسی کافی نیست.");
        await render();
      }catch(error){alert("ذخیره درخواست انجام نشد: "+(error.message||"خطای سرور"));saveReturn.disabled=false;}
      return;
    }
    const deleteReview = event.target.closest("[data-delete-review]");
    if (deleteReview && isAdmin()) {
      deleteReview.disabled = true;
      window.nigaSupabase.from("reviews").delete().eq("id",deleteReview.dataset.deleteReview).then(({error})=>{if(error)alert("حذف دیدگاه انجام نشد: "+error.message);render()});
      return;
    }
    const approveReview = event.target.closest("[data-review-approve]");
    if (approveReview && isAdmin()) {
      approveReview.disabled = true;
      window.nigaSupabase.from("reviews").update({is_approved:approveReview.dataset.approved!=="true"}).eq("id",approveReview.dataset.reviewApprove).then(({error})=>{if(error)alert("تغییر وضعیت دیدگاه انجام نشد: "+error.message);render()});
      return;
    }
    const deleteMessage = event.target.closest("[data-delete-message]");
    if (deleteMessage && isAdmin()) {
      deleteMessage.disabled = true;
      window.nigaSupabase.from("support_messages").delete().eq("id",deleteMessage.dataset.deleteMessage).then(({error})=>{if(error)alert("حذف پیام انجام نشد: "+error.message);render()});
    }
  });

  shell.addEventListener("change",event=>{
    if(event.target.id==="inventoryMovementType"){
      const type=event.target.value,label=$("#inventoryQuantityLabel"),input=$("#inventoryMovementForm")?.elements.quantity;
      if(type==="adjustment"){if(label)label.textContent="موجودی واقعی پس از شمارش";if(input)input.min="0";}
      else if(type==="outbound"){if(label)label.textContent="تعداد خروجی";if(input)input.min="1";}
      else{if(label)label.textContent="تعداد ورودی";if(input)input.min="1";}
    }
    if(event.target.id==="inventoryItemSelect")renderInventoryPicker();
    if(event.target.id==="adminReportRange")render();
  });

  document.addEventListener("submit", async event => {
    if (event.target.id === "adminCategoryForm") {
      event.preventDefault();
      if (!isAdmin()) return;
      const form=event.target, input=form.elements.name, feedback=$("#adminCategoryFeedback"), name=String(input.value||"").trim();
      if(name.length<2||name.length>60){feedback.textContent="نام دسته‌بندی باید بین ۲ تا ۶۰ نویسه باشد.";return;}
      const button=form.querySelector('button[type="submit"]');button.disabled=true;feedback.textContent="در حال ذخیره دسته‌بندی...";
      try{
        const client=window.nigaSupabase;
        const {data:existing,error:lookupError}=await client.from("categories").select("id,name").ilike("name",name).limit(1);
        if(lookupError)throw lookupError;
        if(existing?.length){throw new Error("این دسته‌بندی قبلاً ثبت شده است.");}
        const {data:all,error:allError}=await client.from("categories").select("sort_order").order("sort_order",{ascending:false}).limit(1);
        if(allError)throw allError;
        const {error}=await client.from("categories").insert({name,slug:"category-"+crypto.randomUUID().slice(0,12),is_active:true,sort_order:(Number(all?.[0]?.sort_order)||0)+1});
        if(error)throw error;
        form.reset();feedback.textContent="دسته‌بندی با موفقیت اضافه شد.";
        await window.nigaReloadCatalog?.();
        await render();
      }catch(error){feedback.textContent=error.message||"افزودن دسته‌بندی انجام نشد.";}
      finally{button.disabled=false;}
      return;
    }
    if (event.target.id === "productAdminForm") setTimeout(render, 0);
  });
  document.addEventListener("change", event => {
    if (event.target.matches("[data-order-status]")) setTimeout(render, 0);
  });
  document.addEventListener("click", event => {
    if (event.target.closest("[data-delete-product], [data-edit-product]")) setTimeout(render, 0);
  });

  const observer = new MutationObserver(render);
  observer.observe(section, { attributes: true, attributeFilter: ["hidden"] });
  window.addEventListener("storage", render);
  window.addEventListener("niga:catalog-updated", render);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) render();
  });

  setTab("overview");
  render();
})();