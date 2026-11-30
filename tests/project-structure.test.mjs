import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath) => readFileSync(path.join(root, relativePath), "utf8");

const storefrontPages = [
  "index.html",
  "products.html",
  "about.html",
  "contact.html",
  "favorites.html"
];

const publishedPages = [...storefrontPages, "product.html", "admin/index.html"];

test("published HTML entrypoints exist", () => {
  for (const page of publishedPages) {
    assert.equal(existsSync(path.join(root, page)), true, "Missing page: " + page);
  }
});

test("published pages declare Persian right-to-left layout", () => {
  for (const page of publishedPages) {
    assert.ok(read(page).includes('<html lang="fa" dir="rtl">'), "Invalid document language or direction: " + page);
  }
});

test("storefront admin navigation uses the admin directory route", () => {
  for (const page of storefrontPages) {
    const html = read(page);
    const idPosition = html.indexOf('id="adminNav"');
    assert.ok(idPosition >= 0, "Admin navigation link is missing: " + page);
    const tagStart = html.lastIndexOf("<a", idPosition);
    const tagEnd = html.indexOf(">", idPosition);
    const anchor = html.slice(tagStart, tagEnd + 1);
    assert.ok(anchor.includes('href="admin/"'), "Unexpected admin route in " + page);
  }
});

test("Supabase SDK and dependent scripts load in the required order", () => {
  const requiredScripts = [
    "cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.js",
    "assets/js/supabase-client.js",
    "assets/js/store.js",
    "assets/js/admin.js",
    "assets/js/coupons.js"
  ];
  for (const page of storefrontPages) {
    const html = read(page);
    const positions = requiredScripts.map((src) => html.indexOf(src));
    assert.ok(positions.every((position) => position >= 0), "A required script is missing from " + page);
    assert.deepEqual(positions, [...positions].sort((a,b) => a-b), "Script dependency order is invalid in " + page);
  }
});

test("support form matches its authenticated submission behavior", () => {
  const storeScript = read("assets/js/store.js");
  assert.ok(storeScript.includes("if(!current||!client)"));
  assert.ok(storeScript.includes('from("support_messages").insert'));
  for (const page of storefrontPages) {
    const html = read(page);
    assert.ok(html.includes("برای ارسال پیام باید وارد حساب کاربری شوی؛ نام و ایمیل از اطلاعات حساب ثبت می‌شوند."));
    assert.ok(!html.includes("در نسخهٔ نمایشی در همین مرورگر ذخیره می‌شود."));
    const formStart = html.indexOf('<form class="contact-form" id="contactForm">');
    const formEnd = html.indexOf("</form>", formStart);
    assert.ok(formStart >= 0 && formEnd > formStart, "Support form is missing: " + page);
    const form = html.slice(formStart, formEnd);
    assert.ok(form.includes('name="subject"'));
    assert.ok(form.includes('name="message"'));
    assert.ok(!form.includes('name="name"'));
    assert.ok(!form.includes('name="email"'));
  }
});

test("order and coupon forms retain their expected RPC contracts", () => {
  assert.ok(read("assets/js/store.js").includes('rpc("place_order"'));
  assert.ok(read("assets/js/coupons.js").includes('rpc("validate_coupon"'));
});

test("admin entrypoint contains the isolated admin workspace frame", () => {
  assert.ok(read("admin/index.html").includes('<iframe class="admin-frame"'));
  assert.ok(read("admin/index.html").includes('id="adminFrame"'));
});

test("product image URLs reject unsafe protocols in storefront, detail, and admin views", () => {
  const store = read("assets/js/store.js");
  const detail = read("assets/js/product.js");
  const admin = read("assets/js/admin.js");
  for (const source of [store, detail, admin]) {
    assert.ok(source.includes("safeImageUrl"), "Image URL validation helper is missing");
    assert.ok(source.includes('"http:"') && source.includes('"https:"'), "Image URL protocol allowlist is missing");
  }
  assert.ok(store.includes("if(imageInput&&!safeImageUrl(imageInput))"), "Admin product image input is not validated before save");
  assert.ok(store.includes("safeImageUrl(p.imageUrl)"), "Storefront/cart image rendering bypasses URL validation");
  assert.ok(detail.includes("safeImageUrl(product.imageUrl)"), "Product detail image rendering bypasses URL validation");
  assert.ok(admin.includes("safeImageUrl(product.imageUrl)"), "Admin product image rendering bypasses URL validation");
});

test("inventory RPC preserves NULL as unlimited stock", () => {
  const migration = read("supabase/migrations/20261130140526_reject_inventory_movements_for_unlimited_stock.sql");
  assert.ok(migration.includes("IF v_before IS NULL THEN"), "Unlimited stock guard is missing");
  assert.ok(migration.includes("امکان ثبت گردش انبار وجود ندارد"), "Unlimited stock rejection message is missing");
  assert.ok(!migration.includes("COALESCE(p.stock,0)"), "Unlimited stock must not be coerced to zero");
  assert.ok(migration.indexOf("IF v_before IS NULL THEN") < migration.indexOf("IF p_movement_type = 'inbound' THEN"), "Unlimited stock must be rejected before inventory arithmetic");
});

test("anonymous Data API access is limited to the public storefront read model", () => {
  const migration = read("supabase/migrations/20261130141644_restrict_public_api_table_privileges.sql");
  assert.ok(migration.includes("REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon"));
  for (const table of ["categories", "products", "product_variants", "reviews", "shipping_methods"]) {
    assert.ok(migration.includes("public." + table), "Public read grant is missing: " + table);
  }
  assert.ok(migration.includes("REVOKE INSERT ON TABLE public.profiles FROM authenticated"));
  assert.ok(migration.includes("REVOKE ALL ON TABLES FROM anon, authenticated"));
  assert.ok(migration.includes("REVOKE ALL ON SEQUENCES FROM anon, authenticated"));
  assert.ok(migration.includes("REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated"));
});

test("order fulfillment status never changes payment status automatically", () => {
  const migration = read("supabase/migrations/20261130141220_remove_automatic_order_payment_transitions.sql");
  const store = read("assets/js/store.js");
  assert.ok(migration.includes("DROP TRIGGER IF EXISTS orders_apply_status_accounting"));
  assert.ok(migration.includes("DROP FUNCTION IF EXISTS public.apply_order_status_accounting"));
  assert.ok(store.includes('data-order-payment='));
  assert.ok(store.includes('from("orders").update({payment_status:next})'), "Admin must explicitly update payment status");
  assert.ok(store.includes('from("orders").update({status:statusMap[next]})'), "Order fulfillment status remains independently editable");
});

test("checkout submits identifiers and quantities, not client-controlled prices", () => {
  const store = read("assets/js/store.js");
  const checkoutStart = store.indexOf('client.rpc("place_order"');
  assert.ok(checkoutStart >= 0, "Checkout must use the place_order RPC");
  const checkoutPayload = store.slice(checkoutStart, store.indexOf("});", checkoutStart) + 3);
  assert.ok(checkoutPayload.includes("product_id:item.id"), "Product ID must be sent to the server");
  assert.ok(checkoutPayload.includes("variant_id:item.variant?.id||null"), "Variant ID must be sent to the server");
  assert.ok(checkoutPayload.includes("quantity:item.qty"), "Quantity must be sent to the server");
  assert.ok(checkoutPayload.includes("p_shipping_method_id:"), "Shipping method ID must be sent to the server");
  assert.ok(!/unit_price|unitPrice|p_subtotal|p_total|p_discount/.test(checkoutPayload), "Client-calculated prices or totals must never be authoritative");
  assert.ok(store.includes("p_coupon_code:applied?.code||null"), "Only the coupon code should be submitted; the server recalculates the discount");
});

test("admin recent order status is escaped before HTML rendering", () => {
  const admin = read("assets/js/admin.js");
  assert.ok(
    admin.includes('${esc(statusText(order.status))}'),
    "Order status fallback must be HTML-escaped before rendering"
  );
});

test("dynamic product identifiers are escaped in generated HTML attributes", () => {
  const store = read("assets/js/store.js");
  for (const attribute of [
    "data-product-card=\"' +esc(p.id)+ '\"",
    "data-favorite=\"'+esc(p.id)+'\"",
    "data-review-form=\"'+esc(p.id)+'\"",
    "data-edit-product=\"'+esc(p.id)+'\"",
    "data-delete-product=\"'+esc(p.id)+'\""
  ]) {
    assert.ok(store.includes(attribute), "Product identifier attribute is not escaped: " + attribute);
  }
});
test("admin access checks cannot restore a session after a newer auth event", () => {
  const adminPage = read("admin/index.html");
  assert.ok(adminPage.includes("let adminAuthVersion=0"), "Admin auth event version is missing");
  assert.ok(adminPage.includes("expectedVersion!==adminAuthVersion"), "Stale admin profile lookups must not update the cache");
  assert.ok(adminPage.includes("if(version!==adminAuthVersion)return"), "Initial admin session checks must ignore stale results");
  assert.ok(adminPage.includes('["INITIAL_SESSION","SIGNED_IN","TOKEN_REFRESHED","USER_UPDATED"]'), "Admin page must synchronize cross-tab auth changes");
  assert.ok(adminPage.includes('if(event==="SIGNED_OUT")'), "Admin sign-out events must immediately hide the panel");
});

test("auth state changes are synchronized and stale profile lookups are ignored", () => {
  const store = read("assets/js/store.js");
  assert.ok(store.includes("client.auth.onAuthStateChange("), "Cross-tab auth changes must update the active UI");
  assert.ok(store.includes('if(event==="SIGNED_OUT")'), "Sign-out events must clear the active user");
  assert.ok(store.includes('["SIGNED_IN","TOKEN_REFRESHED","USER_UPDATED"]'), "Sign-in and token refresh events must refresh the profile");
  assert.ok(store.includes("queueMicrotask(async()=>"), "Supabase auth callbacks must not await database queries inline");
  assert.ok(store.includes("expectedVersion!==authEventVersion"), "Older profile lookups must not overwrite newer auth state");
  assert.ok(store.includes("setAuthenticatedUser(data.session.user,initialAuthVersion)"), "Initial session lookup must not overwrite newer auth events");
  assert.ok(store.includes("initialAuthVersion===authEventVersion"), "Initial session failures must not clear a newer authenticated session");
  assert.ok(store.includes("await setAuthenticatedUser(data.user,version)"), "Interactive sign-in must guard profile lookup against newer auth events");
  assert.ok(store.includes("if(version!==authEventVersion)return"), "Interactive sign-in must ignore stale profile lookup results");
  assert.ok(store.includes("if(current?.id!==userId)return"), "Account-scoped reads and writes must ignore responses after an account switch");
  assert.ok(store.includes('.eq("id",userId).select("id,full_name,phone").single()'), "Profile updates must target the captured account ID");
});

test("return evidence uploads and admin review stay within their expected boundaries", () => {
  const store = read("assets/js/store.js");
  const admin = read("assets/js/admin.js");
  assert.ok(store.includes('current.id+"/"+requestId+"/evidence."+extension'), "Evidence files must be placed under the authenticated user UUID folder");
  assert.ok(store.includes('["image/jpeg","image/png","image/webp"].includes(file.type)'), "Customer evidence must be limited to supported image MIME types");
  assert.ok(store.includes("file.size>5*1024*1024"), "Customer evidence must enforce the 5 MB client-side limit");
  assert.ok(store.includes('from("niga-return-evidence").upload(path,file'), "Evidence must use the private evidence bucket");
  assert.ok(store.includes('from("return_requests").insert({id:requestId'), "Return requests must be inserted with the generated request ID");
  assert.ok(admin.includes('createSignedUrl(item.evidence_path,300)'), "Admin evidence links must be short-lived signed URLs");
  assert.ok(admin.includes('from("return_requests").update({status,admin_note:note||null})'), "Admin UI must update only workflow status and note");
});

test("return refund trigger rejects unpaid orders before financial accounting", () => {
  const migration = read("supabase/migrations/20261130173000_reject_refunds_for_unpaid_orders.sql");
  assert.ok(migration.includes("SECURITY DEFINER"), "Refund trigger must retain its required execution mode");
  assert.ok(migration.includes("SET search_path = ''"), "Refund trigger must keep an empty search_path");
  const orderLock = migration.indexOf("FOR UPDATE;");
  const paymentGuard = migration.indexOf("v_order.payment_status NOT IN ('paid', 'partially_refunded')");
  const refundCalculation = migration.indexOf("v_gross :=");
  assert.ok(orderLock >= 0 && paymentGuard > orderLock, "Payment status must be checked after locking the order");
  assert.ok(refundCalculation > paymentGuard, "Payment status must be checked before refund calculation");
  assert.ok(migration.includes("payment_status IS NULL"), "Null payment status must also be rejected");
  assert.ok(migration.includes("برای سفارش پرداخت‌نشده امکان ثبت بازپرداخت وجود ندارد"), "Rejected unpaid refunds must return a clear database error");
});


test("return evidence path must match the request owner and request ID", () => {
  const migration = read("supabase/migrations/20261130174000_validate_return_evidence_owner.sql");
  assert.ok(migration.includes("new.evidence_path IS NOT NULL"), "Evidence path ownership guard is missing");
  assert.ok(migration.includes("new.user_id::text || '/' || new.id::text"), "Evidence path must bind both the authenticated owner and request ID");
  assert.ok(migration.includes("evidence[.](jpg|png|webp)$"), "Evidence path must restrict accepted filenames and extensions");
  assert.ok(migration.includes("مسیر مدرک مرجوعی با حساب و شناسه درخواست مطابقت ندارد"), "Invalid evidence paths must be rejected with a clear error");
  assert.ok(migration.indexOf("new.user_id <> (SELECT auth.uid())") < migration.indexOf("new.evidence_path IS NOT NULL"), "Owner validation must run before evidence path validation");
});
