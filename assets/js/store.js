(() => {
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const pageParams=new URLSearchParams(location.search);
const isAdminPage=pageParams.get("admin")==="1"&&pageParams.get("store")!=="1";
const KEYS={users:"niga-demo-users",user:"niga-demo-current-user",products:"niga-demo-products",cart:"niga-demo-cart",orders:"niga-demo-orders",messages:"niga-demo-messages",favorites:"niga-demo-favorites",reviews:"niga-demo-reviews"};
const seed=[{"id":1,"name":"پوستر انیمه نیگا","description":"پوستر کلکسیونی از دنیای انیمه؛ مناسب اتاق و میز کار.","category":"پوستر انیمه","priceToman":280000,"stock":20,"imageUrl":"assets/images/product-poster-01.svg","active":true},{"id":2,"name":"قاب گوشی طرح انیمه","description":"قاب گوشی با طرح انیمه؛ انتخابی جذاب برای استفاده روزمره.","category":"اکسسوری موبایل","priceToman":550000,"stock":15,"imageUrl":"assets/images/product-phonecase-02.svg","active":true},{"id":3,"name":"پوستر کلکسیونی انیمه","description":"یک طرح هنری برای طرفداران انیمه و تزئین فضای شخصی.","category":"پوستر انیمه","priceToman":220000,"stock":18,"imageUrl":"assets/images/product-artprint-03.svg","active":true},{"id":4,"name":"استیکر پک انیمه","description":"مجموعه استیکرهای رنگی برای لپ‌تاپ، دفتر و وسایل شخصی.","category":"سایر","priceToman":95000,"stock":40,"imageUrl":"assets/images/product-stickers-04.svg","active":true},{"id":5,"name":"دفترچه یادداشت انیمه","description":"دفترچه جمع‌وجور برای یادداشت‌های روزانه و طراحی.","category":"سایر","priceToman":185000,"stock":25,"imageUrl":"assets/images/product-notebook-05.svg","active":true},{"id":6,"name":"پد موس طرح انیمه","description":"پد موس با طرح انیمه برای میز کار و گیمینگ.","category":"اکسسوری موبایل","priceToman":320000,"stock":12,"imageUrl":"assets/images/product-mousepad-06.svg","active":true},{"id":7,"name":"جاکلیدی کلکسیونی","description":"اکسسوری کوچک و دوست‌داشتنی برای کلید و کیف.","category":"سایر","priceToman":125000,"stock":30,"imageUrl":"assets/images/product-keychain-07.svg","active":true},{"id":8,"name":"تابلو دکوراتیو انیمه","description":"تابلوی تزئینی برای کامل‌کردن دکور اتاق طرفداران انیمه.","category":"پوستر انیمه","priceToman":490000,"stock":8,"imageUrl":"assets/images/product-frame-08.svg","active":true},{"id":9,"name":"کیف پارچه‌ای انیمه","description":"کیف سبک روزمره با حال‌وهوای دنیای انیمه.","category":"سایر","priceToman":390000,"stock":10,"imageUrl":"assets/images/product-tote-09.svg","active":true},{"id":10,"name":"ماگ طرح انیمه","description":"ماگ مناسب نوشیدنی‌های گرم و میز کار طرفداران انیمه.","category":"سایر","priceToman":280000,"stock":16,"imageUrl":"assets/images/product-mug-10.svg","active":true}];
const read=(key,fallback)=>{try{const x=JSON.parse(localStorage.getItem(key));return x==null?fallback:x}catch{return fallback}};
const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
let users=[],current=null,products=read(KEYS.products,seed),categories=read("niga-demo-categories",[]),cart=read(KEYS.cart,[]),orders=read(KEYS.orders,[]),messages=read(KEYS.messages,[]),favorites=read(KEYS.favorites,[]),reviews=read(KEYS.reviews,[]),category="all",authMode="login",authResolved=false;let authEventVersion=0; // CHANGED
if(!Array.isArray(products))products=[];
seed.forEach(item=>{if(!products.some(p=>String(p.id)===String(item.id)))products.push({...item})});
const imageRefresh={"1":"https://vograce.com/cdn/shop/files/Customposterssupportbanneranimeposterspropagandapostershandbannerposters1.jpg?v=1773256076&width=1080","2":"https://www.dreamnews.jp/press/0000302945/images/bodyimage2","3":"https://vograce.com/cdn/shop/files/Customposterssupportbanneranimeposterspropagandapostershandbannerposters2.jpg?v=1773256077&width=1000","4":"https://vograce.com/de/cdn/shop/products/StickerSampleBox720_5.jpg?v=1773238022&width=1080","5":"https://vograce.com/cdn/shop/products/custom-spiral-notebooks-vograce-1.jpg?v=1773236149&width=1080","6":"https://content.rozetka.com.ua/goods/images/big/407943808.jpg","7":"https://vograce.com/de/cdn/shop/files/CustomSyntheticWoodenKeychains8002601081.jpg?v=1773259036&width=1080","8":"https://vograce.com/cdn/shop/files/Customposterssupportbanneranimeposterspropagandapostershandbannerposters2.jpg?v=1773256077&width=1000","9":"https://vograce.com/cdn/shop/products/custom-canvas-tote-bags-vograce-1.jpg?v=1773235778&width=1080","10":"https://sw6.elbenwald.de/thumbnail/fc/dc/5d/1676418123/E1073882_6_1920x1920.jpg"};const previousLocalProductImages={"1":"assets/images/gojo-poster.webp","2":"assets/images/deku-phone.webp","3":"assets/images/images-1.webp","4":"assets/images/images-2.webp","5":"assets/images/images-3.webp","6":"assets/images/images-4.webp","7":"assets/images/images-5.webp","8":"assets/images/images-6.webp","9":"assets/images/images-7.webp","10":"assets/images/images-8.webp"};const localProductImages={"1":"assets/images/product-poster-01.svg","2":"assets/images/product-phonecase-02.svg","3":"assets/images/product-artprint-03.svg","4":"assets/images/product-stickers-04.svg","5":"assets/images/product-notebook-05.svg","6":"assets/images/product-mousepad-06.svg","7":"assets/images/product-keychain-07.svg","8":"assets/images/product-frame-08.svg","9":"assets/images/product-tote-09.svg","10":"assets/images/product-mug-10.svg"};products.forEach(p=>{const id=Number(p.id);if(localProductImages[id]&&(p.imageUrl===imageRefresh[id]||p.imageUrl===previousLocalProductImages[id]))p.imageUrl=localProductImages[id]});
const money=n=>new Intl.NumberFormat("fa-IR").format(Number(n)||0)+" تومان";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function safeImageUrl(value){const raw=String(value??"").trim();if(!raw)return "";try{const parsed=new URL(raw,location.href);if(!["http:","https:"].includes(parsed.protocol))return "";return /^[a-z][a-z\d+.-]*:/i.test(raw)||raw.startsWith("//")?parsed.href:raw}catch{return ""}}
const persist=()=>{write(KEYS.products,products);write(KEYS.cart,cart);write(KEYS.orders,orders);write(KEYS.messages,messages);write(KEYS.favorites,favorites);write(KEYS.reviews,reviews);if(current)write(KEYS.user,{id:current.id,name:current.name,email:current.email,role:current.role});else localStorage.removeItem(KEYS.user)};
const toast=m=>{const el=$("#toast");el.textContent=m;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2500)};
function visible(){const q=$("#searchInput").value.trim().toLocaleLowerCase("fa");let list=products.filter(p=>p.active!==false&&(category==="all"||p.category===category||(category==="سایر"&&!["پوستر انیمه","اکسسوری موبایل"].includes(p.category)))&&(p.name+" "+p.description+" "+p.category).toLocaleLowerCase("fa").includes(q));const sort=$("#sortProducts").value;if(sort==="low")list.sort((a,b)=>(a.priceToman||0)-(b.priceToman||0));if(sort==="high")list.sort((a,b)=>(b.priceToman||0)-(a.priceToman||0));if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name,"fa"));return list}
function productImageFallback(p){
const key=(String(p.slug||"")+" "+String(p.name||"")).toLocaleLowerCase("fa");
if(/mousepad|پد موس/.test(key))return "assets/images/product-mousepad-06.svg";
if(/keychain|charm|جاکلیدی|آویز/.test(key))return "assets/images/product-keychain-07.svg";
if(/planner|notebook|دفتر|پلنر/.test(key))return "assets/images/product-notebook-05.svg";
if(/phone.?case|قاب گوشی/.test(key))return "assets/images/product-phonecase-02.svg";
if(/mug|ماگ/.test(key))return "assets/images/product-mug-10.svg";
if(/sticker|استیکر/.test(key))return "assets/images/product-stickers-04.svg";
if(/tote|کیف پارچه/.test(key))return "assets/images/product-tote-09.svg";
if(/frame|تابلو/.test(key))return "assets/images/product-frame-08.svg";
if(/poster|art.?print|پوستر|چاپ هنری/.test(key))return "assets/images/product-artprint-03.svg";
return "assets/images/product-poster-01.svg";
}
function guardSlowImages(root){
if(!root)return;
root.querySelectorAll("img[data-fallback]").forEach(img=>{
const fallback=img.dataset.fallback;
if(!fallback)return;
const timer=setTimeout(()=>{if(!img.complete||img.naturalWidth===0){img.onerror=null;img.src=fallback}},8000);
img.addEventListener("load",()=>clearTimeout(timer),{once:true});
img.addEventListener("error",()=>clearTimeout(timer),{once:true});
});
}
function productCard(p,admin=false,eager=false,highPriority=false){
const hasVariants=Array.isArray(p.variants)&&p.variants.length>0;
const price=Number(p.priceToman||0),compare=Number(p.compareAtPrice||0),hasDiscount=compare>price,discountPercent=hasDiscount?Math.round((1-price/compare)*100):0,ok=price>0&&(hasVariants?p.variants.some(v=>v.stock>0):(p.stock==null||p.stock>0)),liked=favorites.map(id=>String(id)).includes(String(p.id)),productReviews=reviews.filter(r=>String(r.productId)===String(p.id)),avg=productReviews.length?productReviews.reduce((sum,r)=>sum+Number(r.rating||0),0)/productReviews.length:0;
const reviewText=productReviews.length?new Intl.NumberFormat("fa-IR",{maximumFractionDigits:1}).format(avg)+" از ۵ · "+new Intl.NumberFormat("fa-IR").format(productReviews.length)+" نظر":"هنوز نظری ثبت نشده";
return '<article class="product-card" data-product-card="' +esc(p.id)+ '" role="link" tabindex="0" aria-label="مشاهده جزئیات محصول '+esc(p.name)+'"><div class="product-image">'+(p.imageUrl?'<a class="product-image-link" href="product.html?id='+encodeURIComponent(p.id)+'"><img loading="'+(eager?"eager":"lazy")+'" decoding="async" fetchpriority="'+(highPriority?"high":eager?"auto":"low")+'" referrerpolicy="no-referrer" data-fallback="'+esc(productImageFallback(p))+'" src="'+esc(safeImageUrl(p.imageUrl)||productImageFallback(p))+'" alt="'+esc(p.name)+'" onerror="this.onerror=null;this.src=this.dataset.fallback"></a>':'<a class="product-image-placeholder" href="product.html?id='+encodeURIComponent(p.id)+'" aria-label="نمایش جزئیات '+esc(p.name)+'"><span>تصویر محصول ثبت نشده</span></a>')+'<span class="product-tag">'+esc(p.category||"محصول نیگا")+'</span>'+(hasDiscount?'<span class="product-sale-badge">'+discountPercent+'٪ تخفیف</span>':"")+'<button type="button" class="favorite-toggle '+(liked?"is-favorite":"")+'" data-favorite="'+esc(p.id)+'" aria-label="'+(liked?"حذف از":"افزودن به")+' علاقه‌مندی‌ها" aria-pressed="'+liked+'">'+(liked?"♥":"♡")+'</button></div><div class="product-info"><h3><a class="product-title-link" href="product.html?id='+encodeURIComponent(p.id)+'">'+esc(p.name)+'</a></h3><p>'+esc(p.description||"محصول منتخب فروشگاه نیگا")+'</p><div class="product-meta"><span class="price">'+(price>0?(hasDiscount?'<del>'+money(compare)+'</del><strong>'+money(price)+'</strong>':money(price)):"<small>قیمت هنوز ثبت نشده</small>")+'</span>'+(ok?'<a class="add-button" href="product.html?id='+encodeURIComponent(p.id)+'">'+(hasVariants?"انتخاب رنگ و سایز":"مشاهده محصول")+'</a>':'<span class="add-button is-disabled">'+(price===0?"قیمت نامشخص":"ناموجود")+'</span>')+'</div><details class="product-reviews"><summary><span class="review-stars">★</span> '+reviewText+' <span class="review-action">مشاهده / ثبت نظر</span></summary><div class="review-content">'+(productReviews.length?productReviews.slice().sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0)).map(r=>'<article class="customer-review"><div><b>'+esc(r.name||"مشتری نیگا")+'</b><span class="review-stars">'+("★".repeat(Math.max(0,Math.min(5,Number(r.rating)||0))))+'</span></div><p>'+esc(r.comment)+'</p></article>').join(""):'<p class="muted">اولین نفری باش که برای این محصول نظر می‌نویسد.</p>')+(current?'<form class="review-form" data-review-form="'+esc(p.id)+'"><label>امتیاز شما<select name="rating" required><option value="5">۵ ستاره - عالی</option><option value="4">۴ ستاره - خوب</option><option value="3">۳ ستاره - معمولی</option><option value="2">۲ ستاره - ضعیف</option><option value="1">۱ ستاره - خیلی ضعیف</option></select></label><label>نظر شما<textarea name="comment" rows="3" maxlength="700" required placeholder="تجربه‌ات از این محصول را بنویس..."></textarea></label><button class="button button-primary" type="submit">ثبت نظر</button><small class="form-feedback" data-review-feedback></small></form>':'<p class="muted">برای ثبت نظر ابتدا <button type="button" class="review-login" data-review-login>وارد حساب کاربری</button> شو.</p>')+'</div></details>'+(admin?'<div class="admin-product-actions"><button type="button" data-edit-product="'+esc(p.id)+'">ویرایش</button><button type="button" data-delete-product="'+esc(p.id)+'">حذف</button></div>':"")+'</div></article>';
}
function renderFavorites(){
favorites=favorites.map(id=>String(id)).filter((id,i,a)=>a.indexOf(id)===i&&products.some(p=>String(p.id)===id&&p.active!==false));
const list=favorites.map(id=>products.find(p=>String(p.id)===id)).filter(Boolean);
$("#favoriteGrid").innerHTML=list.length?list.map(p=>productCard(p)).join(""):'<p class="empty-products">هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌ای. روی قلب محصولات بزن تا اینجا ذخیره شوند.</p>';guardSlowImages($("#favoriteGrid"));
$("#favoriteCount").textContent=new Intl.NumberFormat("fa-IR").format(favorites.length);
$("#favoriteTotal").textContent=new Intl.NumberFormat("fa-IR").format(favorites.length)+" محصول";
write(KEYS.favorites,favorites);
}
function renderProducts(){
const admin=isAdminPage&&current?.role==="ADMIN",list=visible();
$("#productGrid").innerHTML=list.length?list.map((p,index)=>productCard(p,admin,index<4,index<2)).join(""):'<div class="empty-products">محصولی با این مشخصات پیدا نشد.</div>';guardSlowImages($("#productGrid"));
$("#productCount").textContent=new Intl.NumberFormat("fa-IR").format(products.filter(p=>p.active!==false).length)+" محصول";
$("#apiNote").textContent=window.nigaSupabase?"محصولات از پایگاه داده نیگا بارگذاری می‌شوند.":"اتصال پایگاه داده در دسترس نیست؛ فهرست ذخیره‌شده نمایش داده می‌شود.";
renderFavorites();
}
function cartProducts(){return cart.map(x=>{const p=products.find(y=>String(y.id)===String(x.id)&&y.active!==false);if(!p)return null;const hasVariant=Boolean(x.variantId);return {...p,variant:hasVariant?{id:x.variantId,options:x.variantOptions||{}}:null,cartKey:String(x.id)+"::"+String(x.variantId||""),qty:Math.max(1,Number(x.qty)||1),priceToman:hasVariant?Number(x.unitPrice??p.priceToman):p.priceToman,cartOptions:hasVariant?(x.variantOptions||{}):{},variantStock:hasVariant?x.variantStock:null}}).filter(Boolean)}
function renderCart(){
 // CHANGED: escape cart identifiers before inserting them into HTML attributes.
 const list=cartProducts(),qty=list.reduce((n,p)=>n+p.qty,0),total=list.reduce((n,p)=>n+p.qty*p.priceToman,0);$("#cartCount").textContent=new Intl.NumberFormat("fa-IR").format(qty);$("#cartTotal").textContent=money(total);$("#cartItems").innerHTML=list.length?list.map(p=>'<div class="cart-line"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback="'+esc(productImageFallback(p))+'" src="'+esc(safeImageUrl(p.imageUrl)||productImageFallback(p))+'" alt="" onerror="this.onerror=null;this.src=this.dataset.fallback"><div><b>'+esc(p.name)+'</b><small>'+(Object.keys(p.cartOptions||{}).length?esc(Object.entries(p.cartOptions).map(([k,v])=>({color:"رنگ",size:"سایز",model:"مدل"}[k]||k)+": "+v).join(" · "))+" · ":"")+money(p.priceToman)+'</small><div class="qty-controls"><button data-qty="'+esc(p.cartKey)+'" data-delta="-1">−</button><span>'+new Intl.NumberFormat("fa-IR").format(p.qty)+'</span><button data-qty="'+esc(p.cartKey)+'" data-delta="1">+</button></div></div><button class="remove-item" data-remove="'+esc(p.cartKey)+'">حذف</button></div>').join(""):'<p class="muted">سبد خریدت هنوز خالیه. از محصولات نیگا چیزی انتخاب کن.</p>';guardSlowImages($("#cartItems"));write(KEYS.cart,cart)}
function add(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;if(p.variants?.length){toast("برای افزودن این محصول، ابتدا رنگ یا سایز را در صفحه محصول انتخاب کن.");return}if(!p.priceToman){toast("قیمت این محصول هنوز ثبت نشده است.");return}if(p.stock!=null&&p.stock<=0){toast("این محصول فعلاً موجود نیست.");return}const item=cart.find(x=>x.id===p.id);if(item)item.qty++;else cart.push({id:p.id,qty:1});renderCart();toast("به سبد خرید اضافه شد.")}
function statusLabel(s){return ({PENDING:"در انتظار تأیید",PROCESSING:"در حال آماده‌سازی",SHIPPED:"ارسال شده",COMPLETED:"تحویل شده",PARTIALLY_RETURNED:"مرجوعی جزئی",RETURNED:"مرجوع شده",CANCELLED:"لغو شده"})[s]||s}
function historyStatusLabel(status){return ({pending:"در انتظار تأیید",confirmed:"تأیید سفارش",processing:"در حال آماده‌سازی",shipped:"تحویل به شرکت حمل‌ونقل",delivered:"تحویل شده",partially_returned:"مرجوعی جزئی",returned:"مرجوع شده",cancelled:"لغو شده"})[status]||status}
function orderDate(value){if(!value)return "تاریخ نامشخص";const date=new Date(value);return Number.isNaN(date.getTime())?"تاریخ نامشخص":new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(date)}

function printInvoice(orderNumber){
 const order=orders.find(item=>String(item.id)===String(orderNumber));
 if(!order||(!isAdminPage&&order.userEmail!==current?.email)){toast("فاکتور این سفارش در دسترس نیست.");return}
 const optionLabel=options=>Object.entries(options||{}).map(([key,value])=>({color:"رنگ",size:"سایز",model:"مدل"}[key]||key)+": "+value).join("، ");
 const rows=(order.items||[]).map(item=>'<tr><td>'+esc(item.name||"محصول")+(Object.keys(item.variantOptions||{}).length?'<small>'+esc(optionLabel(item.variantOptions))+'</small>':"")+'</td><td>'+new Intl.NumberFormat("fa-IR").format(item.quantity||1)+'</td><td>'+money(item.priceToman)+'</td><td>'+money((Number(item.priceToman)||0)*(Number(item.quantity)||1))+'</td></tr>').join("");
 const doc='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="format-detection" content="telephone=no"><title>فاکتور سفارش '+esc(order.id)+' - نیگا</title><style>*{box-sizing:border-box}html{width:100%;-webkit-text-size-adjust:100%;text-size-adjust:100%}body{font-family:Tahoma,Arial,sans-serif;color:#26233a;background:#f6f4fa;margin:0;padding:20px;font-size:16px;line-height:1.9}.invoice{width:100%;max-width:900px;margin:0 auto;padding:clamp(16px,3vw,32px);background:#fff;border:1px solid #e8e2f1;border-radius:16px;box-shadow:0 12px 35px #30204a12}.head{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;border-bottom:2px solid #7657d5;padding-bottom:18px}.head h1{font-size:26px;margin:0 0 3px;color:#382c57}.muted{color:#777187;font-size:12px}.meta{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:22px 0}.meta div{min-width:0;background:#f7f5fb;border:1px solid #eee9f5;padding:10px 12px;border-radius:9px;overflow-wrap:anywhere}.meta b{color:#5b4a7b}table{width:100%;border-collapse:collapse;margin:20px 0;table-layout:fixed}th,td{border:1px solid #e6e1ec;padding:10px;text-align:right;overflow-wrap:anywhere}th{background:#f1edf8;color:#51436d;font-size:13px}td{font-size:14px}td small{display:block;color:#777187;font-size:12px}.totals{width:100%;max-width:390px;margin:22px 0 0 auto}.totals div{display:flex;justify-content:space-between;gap:12px;padding:6px 0}.grand{border-top:2px solid #7657d5;margin-top:8px;padding-top:12px!important;font-weight:900;font-size:18px;color:#493477}.foot{border-top:1px solid #e8e2f1;margin-top:28px;padding-top:12px;color:#777187;font-size:12px}.print-button{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin-top:18px;padding:0 22px;border:0;border-radius:11px;background:linear-gradient(110deg,#7657d5,#9b75e8);color:#fff;font-family:inherit;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 7px 18px #7657d52b}.print-button:focus-visible{outline:3px solid #c9b8f4;outline-offset:3px}.print-hint{display:block;margin-top:8px;color:#777187;font-size:12px}@media(max-width:720px){body{padding:10px;font-size:14px}.invoice{padding:15px;border-radius:12px}.head h1{font-size:20px}.head{gap:8px}.meta{grid-template-columns:1fr;gap:7px;margin:15px 0}.meta div{padding:8px 10px}table{margin:14px 0}th,td{padding:7px 5px;font-size:11px}td small{font-size:10px}.totals{max-width:none}.grand{font-size:16px}.print-button{width:100%;min-height:50px;font-size:14px}}@media print{@page{size:A4;margin:14mm}body{padding:0;background:#fff;font-size:12px}.invoice{max-width:none;padding:0;border:0;border-radius:0;box-shadow:none}.print-button,.print-hint{display:none!important}.meta div{break-inside:avoid}table{break-inside:auto}tr{break-inside:avoid;break-after:auto}}</style></head><body><main class="invoice"><header class="head"><div><h1>فاکتور فروش نیگا</h1><div class="muted">NIGA STORE</div></div><div><b>شماره فاکتور: '+esc(order.id)+'</b><br><span class="muted">'+esc(orderDate(order.createdAt))+'</span></div></header><section class="meta"><div><b>خریدار:</b> '+esc(order.customerName||"ثبت نشده")+'</div><div><b>شماره تماس:</b> '+esc(order.phone||"ثبت نشده")+'</div><div><b>نشانی تحویل:</b> '+esc(order.address||"ثبت نشده")+'</div><div><b>روش ارسال:</b> '+esc(order.shippingMethodName||"ثبت نشده")+'</div></section><table><colgroup><col style="width:48%"><col style="width:12%"><col style="width:20%"><col style="width:20%"></colgroup><thead><tr><th>شرح کالا</th><th>تعداد</th><th>قیمت واحد</th><th>مبلغ</th></tr></thead><tbody>'+rows+'</tbody></table><section class="totals"><div><span>جمع کالاها</span><b>'+money(order.subtotalToman)+'</b></div><div><span>تخفیف</span><b>− '+money(order.discountToman)+'</b></div><div><span>هزینه ارسال</span><b>'+money(order.shippingCostToman)+'</b></div><div class="grand"><span>مبلغ نهایی</span><b>'+money(order.totalToman)+'</b></div></section><footer class="foot">این فاکتور بر اساس اطلاعات ثبت‌شده هنگام ثبت سفارش صادر شده است.</footer><button class="print-button" type="button" onclick="window.print()">چاپ فاکتور / ذخیره PDF</button><span class="print-hint">برای ذخیره PDF، در پنجره چاپ گزینه «ذخیره به‌صورت PDF» را انتخاب کن.</span></main></body></html>';
 const invoiceUrl=URL.createObjectURL(new Blob([doc],{type:"text/html;charset=utf-8"}));
 const popup=window.open(invoiceUrl,"_blank");
 if(!popup){URL.revokeObjectURL(invoiceUrl);toast("مرورگر بازشدن فاکتور را مسدود کرده است؛ پنجره‌های بازشو را برای سایت فعال کن.");return}
 try{popup.opener=null;popup.focus()}catch(_error){}
 setTimeout(()=>URL.revokeObjectURL(invoiceUrl),120000);
}
async function saveCustomerProfile(event){
 event.preventDefault();
 const form=event.currentTarget,button=form.querySelector('button[type="submit"]'),feedback=$("#profileFeedback");
 if(!current||current.role==="ADMIN"){feedback.textContent="برای ویرایش اطلاعات، با حساب مشتری وارد شو.";feedback.className="form-feedback is-error";return}
 const userId=current.id; // CHANGED
 const values=new FormData(form),name=String(values.get("fullName")||"").trim(),phone=String(values.get("phone")||"").trim();
 if(name.length<2||name.length>100){feedback.textContent="نام باید بین ۲ تا ۱۰۰ نویسه باشد.";feedback.className="form-feedback is-error";return}
 if(phone&&!/^[0-9۰-۹+() -]{8,20}$/.test(phone)){feedback.textContent="شماره تماس معتبر نیست.";feedback.className="form-feedback is-error";return}
 const originalText="ذخیره اطلاعات";
 button.disabled=true;button.textContent="در حال ذخیره اطلاعات...";feedback.textContent="اطلاعات در حال ذخیره در حساب کاربری است.";feedback.className="form-feedback is-loading";
 try{
  const {data,error}=await window.nigaSupabase.from("profiles").update({full_name:name,phone}).eq("id",userId).select("id,full_name,phone").single(); // CHANGED
  if(error)throw error;
  if(current?.id!==userId)return; // CHANGED
  if(!data||data.id!==userId)throw new Error("تأیید ذخیره اطلاعات از پایگاه داده دریافت نشد."); // CHANGED
  current.name=data.full_name||name;current.phone=data.phone||"";persist();syncAccount();
  feedback.textContent="اطلاعات با موفقیت ذخیره شد. نام و شماره تماس جدید در حساب شما ثبت شدند.";feedback.className="form-feedback is-success";
  button.textContent="ذخیره شد";
  toast("اطلاعات حساب با موفقیت به‌روزرسانی شد.");
 }catch(error){
  feedback.textContent="ذخیره اطلاعات انجام نشد: "+(error.message||"خطای ارتباط با سرور");feedback.className="form-feedback is-error";
  button.textContent=originalText;
 }finally{button.disabled=false}
}
async function loadLoyaltyAccount(reward = null){
 const host=$("#loyaltyWallet");
 if(!host)return;
 if(!current||!window.nigaSupabase){host.innerHTML='<p class="muted">برای مشاهده امتیازها وارد حساب کاربری شو.</p>';return}
 const userId=current.id;
 if(!host.dataset.loyaltyBound){
  host.dataset.loyaltyBound="true";
  host.addEventListener("submit",async event=>{
   const form=event.target.closest("#loyaltyRedeemForm");
   if(!form)return;
   event.preventDefault();
   if(!current||!window.nigaSupabase)return;
   const requestUserId=current.id;
   const points=Number(new FormData(form).get("points"));
   const feedback=$("#loyaltyRedeemFeedback",host);
   const button=form.querySelector('button[type="submit"]');
   if(!Number.isSafeInteger(points)||points<1){if(feedback)feedback.textContent="تعداد امتیاز باید عدد صحیح مثبت باشد.";return}
   if(button)button.disabled=true;
   if(feedback)feedback.textContent="در حال تبدیل امتیاز...";
   try{
    const result=await window.nigaSupabase.rpc("redeem_loyalty_points",{p_points:points});
    if(result.error)throw result.error;
    if(current&&current.id===requestUserId)await loadLoyaltyAccount(result.data);
   }catch(error){
    if(feedback)feedback.textContent=error.message||"تبدیل امتیاز انجام نشد.";
    if(button)button.disabled=false;
   }
  });
 }
 host.innerHTML='<p class="muted">در حال دریافت اطلاعات باشگاه مشتریان...</p>';
 try{
  const results=await Promise.all([
   window.nigaSupabase.rpc("get_loyalty_summary"),
   window.nigaSupabase.from("loyalty_transactions").select("id,points_delta,transaction_type,description,created_at").eq("user_id",userId).order("created_at",{ascending:false}).limit(8)
  ]);
  if(results[0].error)throw results[0].error;
  if(results[1].error)throw results[1].error;
  if(!current||current.id!==userId)return;
  const data=results[0].data||{},balance=Number(data.points_balance)||0;
  const tiers={bronze:"برنزی",silver:"نقره‌ای",gold:"طلایی",platinum:"پلاتینیوم"};
  const labels={earn:"امتیاز خرید",reversal:"برگشت امتیاز",redeem:"تبدیل به کد تخفیف",manual_adjustment:"اصلاح امتیاز"};
  const history=(results[1].data||[]).map(item=>'<li><span><b>'+esc(labels[item.transaction_type]||item.description||"تغییر امتیاز")+'</b><small>'+esc(orderDate(item.created_at))+'</small></span><strong class="'+(Number(item.points_delta)>=0?"loyalty-positive":"loyalty-negative")+'">'+(Number(item.points_delta)>0?"+":"")+new Intl.NumberFormat("fa-IR").format(Number(item.points_delta))+'</strong></li>').join("");
  const progress=Math.max(0,Math.min(100,Number(data.progress_percent)||0));
  const rewardRows=(Array.isArray(data.rewards)?data.rewards:[]).map(item=>'<article class="loyalty-reward-result"><span>کد تخفیف اختصاصی</span><b dir="ltr">'+esc(item.code)+'</b><small>'+money(item.discount_toman)+' تخفیف · اعتبار تا '+esc(orderDate(item.expires_at))+'</small><p>این کد فقط برای همین حساب کاربری معتبر است؛ در مرحله ثبت سفارش واردش کن.</p></article>').join("");
  const rewardHtml=rewardRows?'<section class="loyalty-customer-rewards"><h4>کدهای تخفیف امتیازی من</h4>'+rewardRows+'</section>':(reward?'<div class="loyalty-reward-result"><span>کد تخفیف اختصاصی شما</span><b dir="ltr">'+esc(reward.code)+'</b><small>'+money(reward.discount_toman)+' تخفیف · اعتبار تا '+esc(orderDate(reward.expires_at))+'</small><p>این کد فقط برای همین حساب کاربری معتبر است و در مرحله ثبت سفارش وارد می‌شود.</p></div>':"");
  const minPoints=Number(data.minimum_redeem_points)||100;
  const redeemHtml=data.is_enabled?'<form id="loyaltyRedeemForm" class="loyalty-redeem-form"><label>تعداد امتیاز برای تبدیل<input name="points" type="number" min="'+minPoints+'" step="'+minPoints+'" max="'+Math.max(0,balance)+'" required placeholder="مثلاً ۱۰۰"></label><button class="button button-primary" type="submit" '+(balance<minPoints?"disabled":"")+'>تبدیل به کد تخفیف</button><small>هر امتیاز معادل '+money(data.reward_toman_per_point||100)+' است؛ حداقل تبدیل '+new Intl.NumberFormat("fa-IR").format(minPoints)+' امتیاز.</small><p id="loyaltyRedeemFeedback" class="form-feedback" aria-live="polite"></p></form>':'<p class="muted">باشگاه مشتریان موقتاً غیرفعال است؛ امتیازهای ثبت‌شده محفوظ هستند.</p>';
  host.innerHTML='<section class="loyalty-wallet-card"><div class="loyalty-wallet-heading"><div><span>باشگاه مشتریان نیگا</span><h3>سطح '+esc(tiers[data.tier]||"برنزی")+'</h3></div><div class="loyalty-points"><b>'+new Intl.NumberFormat("fa-IR").format(balance)+'</b><small>امتیاز قابل استفاده</small></div></div><div class="loyalty-tier-progress"><div><span>پیشرفت سطح بعدی</span><b>'+Math.round(progress)+'٪</b></div><div class="loyalty-progress-track"><span style="width:'+progress+'%"></span></div><small>'+(data.next_tier?"برای سطح "+esc(tiers[data.next_tier])+"، مجموع خرید پرداخت‌شده و تحویل‌شده باید به "+money(data.next_threshold)+" برسد.":"بالاترین سطح باشگاه مشتریان را داری.")+'</small></div><div class="loyalty-wallet-stats"><div><small>مجموع خرید واجد شرایط</small><b>'+money(data.lifetime_spend)+'</b></div><div><small>کل امتیازهای کسب‌شده</small><b>'+new Intl.NumberFormat("fa-IR").format(Number(data.lifetime_earned)||0)+'</b></div></div></section>'+rewardHtml+'<section class="loyalty-redeem-card"><h4>تبدیل امتیاز به تخفیف</h4><p>به ازای هر '+money(data.toman_per_point||10000)+' خرید پرداخت‌شده و تحویل‌شده، یک امتیاز دریافت می‌کنی.</p>'+redeemHtml+'</section><section class="loyalty-history"><h4>گردش امتیازها</h4>'+(history?'<ul>'+history+'</ul>':'<p class="muted">هنوز تراکنشی در باشگاه مشتریان ثبت نشده است.</p>')+'</section>';
 }catch(error){
  if(current&&current.id===userId)host.innerHTML='<p class="form-feedback is-error">دریافت امتیازهای باشگاه مشتریان ناموفق بود: '+esc(error.message||"خطای ارتباط با سرور")+'</p>';
 }
}
function renderMyOrders(){
 const list=orders.filter(o=>o.userEmail===current?.email).sort((a,b)=>b.id-a.id);
 $("#myOrders").innerHTML=list.length?list.map(o=>{
  const items=Array.isArray(o.items)?o.items:[];
  const history=Array.isArray(o.history)&&o.history.length?o.history:[{status:String(o.status||"PENDING").toLowerCase(),note:"وضعیت فعلی سفارش",createdAt:o.createdAt}];
  const historyHtml=history.map((entry,index)=>'<li class="order-timeline-item '+(index===history.length-1?"is-latest":"")+'"><span class="order-timeline-dot"></span><div><b>'+esc(historyStatusLabel(entry.status))+'</b><small>'+esc(entry.note||"")+'</small><time>'+esc(orderDate(entry.createdAt))+'</time></div></li>').join("");
  const returnStatusLabel=status=>({pending:"در انتظار بررسی",approved:"تأیید شده",rejected:"رد شده",received:"کالا دریافت شده",completed:"درخواست تکمیل شده"})[status]||"نامشخص";
  const itemHtml=items.length?items.map(item=>{
   const existing=(o.returnRequests||[]).find(request=>request.order_item_id===item.id);
   const variantText=Object.keys(item.variantOptions||{}).length?' · '+esc(Object.entries(item.variantOptions).map(([k,v])=>({color:"رنگ",size:"سایز",model:"مدل"}[k]||k)+": "+v).join(" · ")):"";
   const requestHtml=existing?'<div class="return-request-state"><b>درخواست '+(existing.request_type==="exchange"?"تعویض":"مرجوعی")+'</b><span>'+returnStatusLabel(existing.status)+'</span>'+(Number(existing.refund_amount)>0?'<small>مبلغ بازپرداخت‌شده: '+money(existing.refund_amount)+'</small>':"")+'<small>دلیل: '+esc(existing.reason)+'</small>'+(existing.admin_note?'<small>پاسخ مدیر: '+esc(existing.admin_note)+'</small>':"")+'</div>':'<form class="return-request-form" data-return-form data-order-id="'+esc(o.uuid)+'" data-order-item-id="'+esc(item.id)+'" data-max-quantity="'+Number(item.quantity||1)+'"><strong>درخواست مرجوعی یا تعویض</strong><div class="return-request-fields"><label>نوع درخواست<select name="requestType" required><option value="return">مرجوعی</option><option value="exchange">تعویض</option></select></label><label>تعداد<input name="quantity" type="number" min="1" max="'+Number(item.quantity||1)+'" value="1" required></label><label>دلیل درخواست<select name="reason" required><option value="">انتخاب دلیل</option><option>کالا آسیب‌دیده است</option><option>کالای اشتباه ارسال شده</option><option>مغایرت با توضیحات محصول</option><option>سایز یا مدل مناسب نیست</option><option>سایر موارد</option></select></label></div><label>توضیحات تکمیلی<textarea name="details" rows="2" maxlength="1000" placeholder="شرح مشکل یا توضیح درخواست"></textarea></label><label>تصویر کالا (اختیاری، حداکثر ۵ مگابایت)<input name="evidence" type="file" accept="image/jpeg,image/png,image/webp"></label><button class="button button-ghost" type="submit">ثبت درخواست</button><small class="return-feedback" aria-live="polite"></small></form>';
   return '<li class="order-item-with-return"><div><span>'+esc(item.name||"محصول")+variantText+' × '+new Intl.NumberFormat("fa-IR").format(Number(item.quantity)||1)+'</span><small>'+money((Number(item.priceToman)||0)*(Number(item.quantity)||1))+'</small>'+requestHtml+'</div></li>';
  }).join(""):'<li>جزئیات اقلام ثبت نشده است.</li>';
  let safeTrackingUrl="";
  if(o.trackingUrl){try{const parsedTrackingUrl=new URL(o.trackingUrl);if(["http:","https:"].includes(parsedTrackingUrl.protocol))safeTrackingUrl=parsedTrackingUrl.href;}catch(_error){}}
  const tracking=o.shippingCarrier||o.trackingNumber||o.trackingUrl?'<div class="order-tracking"><strong>اطلاعات مرسوله</strong><span>شرکت حمل: '+esc(o.shippingCarrier||o.shippingMethodName||"ثبت نشده")+'</span><span>کد رهگیری: '+esc(o.trackingNumber||"هنوز ثبت نشده")+'</span>'+(safeTrackingUrl?'<a href="'+esc(safeTrackingUrl)+'" target="_blank" rel="noopener noreferrer">پیگیری مرسوله در سایت شرکت حمل‌ونقل</a>':"")+'</div>':'<p class="order-tracking-pending">اطلاعات کد رهگیری پس از تحویل بسته به شرکت حمل‌ونقل در همین قسمت نمایش داده می‌شود.</p>';
  return '<article class="order-card order-card-detailed"><header class="order-card-heading"><div><b>سفارش شماره '+esc(o.id)+'</b><small>ثبت شده در '+esc(orderDate(o.createdAt))+'</small></div><span class="order-status-pill">'+esc(statusLabel(o.status))+'</span></header><div class="order-card-actions"><button type="button" class="button button-ghost" data-invoice-id="'+esc(o.id)+'">مشاهده و چاپ فاکتور</button></div><details class="order-details" open><summary>جزئیات سفارش</summary><ul class="order-item-list">'+itemHtml+'</ul><div class="order-price-breakdown"><span>جمع محصولات <b>'+money(o.subtotalToman)+'</b></span><span>تخفیف <b>− '+money(o.discountToman)+'</b></span><span>روش ارسال <b>'+esc(o.shippingMethodName||"ثبت نشده")+'</b></span><span>هزینه ارسال <b>'+money(o.shippingCostToman)+'</b></span><strong>مبلغ نهایی <b>'+money(o.totalToman)+'</b></strong></div><div class="order-delivery-address"><b>نشانی تحویل</b><p>'+esc(o.address||"ثبت نشده")+'</p></div></details><section class="order-timeline"><h4>مراحل سفارش</h4><ol>'+historyHtml+'</ol></section>'+tracking+'</article>';
 }).join(""):'<p class="muted">هنوز سفارشی ثبت نکرده‌ای.</p>';
}
function renderAdminOrders(){
 const box=$("#adminOrders");if(!box)return;
 const dateText=value=>{if(!value)return "تاریخ نامشخص";const date=new Date(value);return Number.isNaN(date.getTime())?"تاریخ نامشخص":new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(date)};
 box.innerHTML=orders.length?orders.slice().sort((a,b)=>b.id-a.id).map(o=>{
  const items=Array.isArray(o.items)?o.items:[];
  const itemHtml=items.length?items.map(item=>'<li><span>'+esc(item.name||"محصول")+(Object.keys(item.variantOptions||{}).length?' · '+esc(Object.entries(item.variantOptions).map(([k,v])=>({color:"رنگ",size:"سایز",model:"مدل"}[k]||k)+": "+v).join(" · ")):"")+' × '+new Intl.NumberFormat("fa-IR").format(Number(item.quantity)||1)+'</span><b>'+money((Number(item.priceToman)||0)*(Number(item.quantity)||1))+'</b></li>').join(""):'<li>جزئیات اقلام برای این سفارش ذخیره نشده است.</li>';
  return '<article class="admin-order" data-order-shipping="'+esc(o.id)+'"><div class="admin-order-heading"><b>سفارش #'+esc(o.id)+' · '+esc(o.customerName||"بدون نام")+'</b><time>'+dateText(o.createdAt)+'</time></div><div class="admin-order-contact"><span>تلفن: '+esc(o.phone||"ثبت نشده")+'</span><span>'+((String(o.userEmail||"").includes("@"))?"ایمیل: "+esc(o.userEmail):"شناسه حساب: "+esc(String(o.userEmail||"ثبت نشده").slice(0,8)))+'</span></div><div class="admin-order-items"><strong>اقلام سفارش</strong><ul>'+itemHtml+'</ul></div><div class="admin-order-total">مبلغ کل: <b>'+money(o.totalToman)+'</b>'+(o.refundedAmountToman>0?'<br><small>مبلغ مستردشده: '+money(o.refundedAmountToman)+'</small><br><small>مانده خالص: '+money(Math.max(0,o.totalToman-o.refundedAmountToman))+'</small>':"")+'</div><div class="order-card-actions"><button type="button" class="button button-ghost" data-invoice-id="'+esc(o.id)+'">چاپ فاکتور</button></div><div class="admin-order-address"><strong>نشانی تحویل</strong><p>'+esc(o.address||"ثبت نشده")+'</p></div>'+(o.note?'<div class="admin-order-note"><strong>توضیحات مشتری</strong><p>'+esc(o.note)+'</p></div>':"")+'<label class="admin-order-status">وضعیت سفارش<select data-order-status="'+esc(o.id)+'"><option value="PENDING" '+(o.status==="PENDING"?"selected":"")+'>در انتظار تأیید</option><option value="PROCESSING" '+(o.status==="PROCESSING"?"selected":"")+'>در حال آماده‌سازی</option><option value="SHIPPED" '+(o.status==="SHIPPED"?"selected":"")+'>ارسال شده</option><option value="COMPLETED" '+(o.status==="COMPLETED"?"selected":"")+'>تکمیل شده</option>'+(o.status==="PARTIALLY_RETURNED"?'<option value="PARTIALLY_RETURNED" selected disabled>مرجوعی جزئی</option>':"")+(o.status==="RETURNED"?'<option value="RETURNED" selected disabled>مرجوع شده</option>':"")+'<option value="CANCELLED" '+(o.status==="CANCELLED"?"selected":"")+'>لغو شده</option></select></label><label class="admin-order-payment">وضعیت پرداخت<select data-order-payment="'+esc(o.id)+'"><option value="unpaid" '+(o.paymentStatus==="unpaid"?"selected":"")+'>پرداخت‌نشده</option><option value="paid" '+(o.paymentStatus==="paid"?"selected":"")+'>پرداخت‌شده</option>'+(o.paymentStatus==="partially_refunded"?'<option value="partially_refunded" selected disabled>بخشی مسترد شده</option>':"")+'<option value="refunded" '+(o.paymentStatus==="refunded"?"selected":"")+'>مستردشده</option></select></label><div class="admin-order-shipping-choice"><strong>روش ارسال انتخاب‌شده توسط مشتری</strong><div><b>'+esc(o.shippingMethodName||"در اطلاعات این سفارش ثبت نشده")+'</b><span>هزینه ارسال: '+money(o.shippingCostToman)+'</span></div></div><div class="admin-shipping-editor"><strong>ثبت اطلاعات مرسوله پس از تحویل به شرکت حمل‌ونقل</strong><label>شرکت حمل‌ونقل<input type="text" maxlength="80" data-shipping-carrier value="'+esc(o.shippingCarrier||o.shippingMethodName||"")+'" placeholder="نام شرکت حمل‌ونقل"></label><label>کد رهگیری<input type="text" maxlength="120" data-tracking-number value="'+esc(o.trackingNumber||"")+'" dir="ltr" placeholder="کد مرسوله"></label><label>لینک پیگیری مرسوله<input type="url" maxlength="1000" data-tracking-url value="'+esc(o.trackingUrl||"")+'" dir="ltr" placeholder="https://..."></label><button type="button" class="button button-primary" data-save-shipping="'+esc(o.id)+'">ذخیره اطلاعات ارسال</button></div></article>';
 }).join(""):'<p class="muted">هنوز سفارشی ثبت نشده است.</p>';
}
function showAdmin(){const isAdmin=current?.role==="ADMIN";const panel=$("#adminSection");if(panel)panel.hidden=!(isAdmin&&isAdminPage);const nav=$("#adminNav");if(nav)nav.hidden=true;if(isAdminPage&&!authResolved)return;if(isAdminPage&&!isAdmin){if(panel)panel.hidden=true;return}if(isAdmin)renderAdminOrders();renderProducts()}
function setCustomerView(view){const allowed=["profile","loyalty","orders"];const selected=allowed.includes(view)?view:"profile";const modal=$("#accountModal");if(!modal)return;modal.querySelectorAll("[data-customer-panel]").forEach(panel=>{panel.hidden=panel.dataset.customerPanel!==selected});modal.querySelectorAll("[data-customer-view]").forEach(button=>{const active=button.dataset.customerView===selected;button.classList.toggle("is-active",active);if(active)button.setAttribute("aria-current","page");else button.removeAttribute("aria-current")})}
function syncAccount(){const yes=!!current;const accountModal=$("#accountModal");if(accountModal)accountModal.classList.toggle("has-customer-session",yes);$("#authForm").hidden=yes;$("#switchAuth").hidden=yes;$("#accountContent").hidden=!yes;if(yes){const activeCustomerView=$("#accountModal [data-customer-view].is-active")?.dataset.customerView||"profile";setCustomerView(activeCustomerView);$("#accountUser").innerHTML="<b>"+esc(current.name)+"</b><small>"+esc(current.email)+"</small>";const profileForm=$("#profileForm");if(profileForm){profileForm.elements.fullName.value=current.name||"";profileForm.elements.phone.value=current.phone||""}renderMyOrders();loadLoyaltyAccount()}else{const wallet=$("#loyaltyWallet");if(wallet)wallet.innerHTML=""}showAdmin()}
function openAccount(view){if(view)setCustomerView(view);$("#accountModal").showModal();syncAccount()}
function setMode(mode){authMode=mode;$("#authNameWrap").hidden=mode==="login";$("#authNameWrap").querySelector("input").required=mode==="register";$("#authTitle").textContent=mode==="login"?"ورود به حساب":"ساخت حساب جدید";$("#authSubmit").textContent=mode==="login"?"ورود":"ثبت‌نام";$("#switchAuth").textContent=mode==="login"?"حساب نداری؟ ثبت‌نام کن":"حساب داری؟ وارد شو";$("#authFeedback").textContent=""}
async function submitAuth(e){e.preventDefault();const client=window.nigaSupabase;if(!client){$("#authFeedback").textContent=window.nigaSupabaseError||"اتصال به سرور برقرار نشد.";return}const f=new FormData(e.currentTarget),email=String(f.get("email")).trim().toLowerCase(),password=String(f.get("password"));const button=$("#authSubmit");button.disabled=true;$("#authFeedback").textContent="در حال بررسی اطلاعات...";try{if(authMode==="register"){const name=String(f.get("name")).trim();if(name.length<2||password.length<8){$("#authFeedback").textContent="نام و رمز عبور حداقل ۸ کاراکتری لازم است.";return}const {data,error}=await client.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:window.location.origin+window.location.pathname}});if(error)throw error;if(!data.session){$("#authFeedback").textContent="حساب ساخته شد. ایمیل تأیید را باز کن و لینک تازه را بزن؛ بعد از تأیید می‌توانی وارد شوی.";return}const version=authEventVersion;await setAuthenticatedUser(data.user,version);if(version!==authEventVersion)return;$("#authFeedback").textContent="";toast("حساب کاربری ساخته شد.");syncAccount();return}const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;const version=authEventVersion;await setAuthenticatedUser(data.user,version);if(version!==authEventVersion)return;$("#authFeedback").textContent="";toast("خوش آمدی "+current.name);syncAccount()}catch(error){$("#authFeedback").textContent=error.message==="Invalid login credentials"?"ایمیل یا رمز عبور درست نیست.":error.message||"ورود انجام نشد."}finally{button.disabled=false}}
async function deleteProduct(id){const client=window.nigaSupabase;if(!client||current?.role!=="ADMIN"){toast("دسترسی مدیر برای این عملیات لازم است.");return}if(!confirm("این محصول برای همیشه حذف شود؟ این کار قابل بازگشت نیست؛ سابقه سفارش‌ها حفظ می‌شود اما نظرهای این محصول حذف خواهند شد."))return;try{const {data,error}=await client.from("products").delete().eq("id",id).select("id").single();if(error)throw error;if(!data)throw new Error("محصول پیدا نشد یا اجازه حذف وجود ندارد.");cart=cart.filter(item=>String(item.id)!==String(id));favorites=favorites.filter(item=>String(item)!==String(id));persist();await loadCatalogFromSupabase();renderCart();toast("محصول به‌طور کامل حذف شد.")}catch(error){toast("حذف محصول انجام نشد: "+(error.message||"خطای سرور"));console.error("Delete product:",error)}}
async function toggleProductActive(id){const client=window.nigaSupabase;if(!client||current?.role!=="ADMIN"){toast("دسترسی مدیر برای این عملیات لازم است.");return}const product=products.find(item=>String(item.id)===String(id));if(!product)return;const nextActive=product.active===false;if(!nextActive&&!confirm("این محصول از فروشگاه غیرفعال شود؟"))return;try{const {error}=await client.from("products").update({is_active:nextActive}).eq("id",id);if(error)throw error;await loadCatalogFromSupabase();toast(nextActive?"محصول دوباره فعال شد.":"محصول غیرفعال شد؛ اطلاعاتش باقی می‌ماند.")}catch(error){toast("تغییر وضعیت محصول انجام نشد: "+(error.message||"خطای سرور"));console.error("Toggle product:",error)}}
function variantEditorRow(variant={}){
 const options=variant.options||{};
 return '<div class="product-variant-row" data-variant-row data-variant-id="'+esc(variant.id||"")+'"><label>رنگ<input data-variant-field="color" maxlength="60" value="'+esc(options.color||"")+'" placeholder="مشکی"></label><label>سایز<input data-variant-field="size" maxlength="40" value="'+esc(options.size||"")+'" placeholder="XL"></label><label>مدل<input data-variant-field="model" maxlength="60" value="'+esc(options.model||"")+'" placeholder="طرح اول"></label><label>کد کالا<input data-variant-field="sku" maxlength="80" value="'+esc(variant.sku||"")+'" placeholder="اختیاری"></label><label>قیمت مستقل (تومان)<input data-variant-field="price" type="number" min="0" step="1000" value="'+(variant.price??"")+'" placeholder="قیمت اصلی"></label><label>موجودی این تنوع<input data-variant-field="stock" type="number" min="0" step="1" required value="'+(Number.isInteger(Number(variant.stock))?Number(variant.stock):0)+'"></label><button type="button" class="button button-ghost" data-remove-variant>حذف ردیف</button></div>';
}
function addVariantEditorRow(variant={}){const host=$("#productVariantRows");if(!host)return;host.querySelector(".muted")?.remove();host.insertAdjacentHTML("beforeend",variantEditorRow(variant))}
async function loadProductVariantEditor(productId){
 const host=$("#productVariantRows");if(!host)return;host.innerHTML='<p class="muted">در حال دریافت تنوع‌ها...</p>';
 const {data,error}=await window.nigaSupabase.from("product_variants").select("id,sku,options,price,stock").eq("product_id",productId).order("sort_order",{ascending:true});
 if(error)throw error;host.innerHTML="";(data||[]).forEach(addVariantEditorRow);if(!data?.length)host.innerHTML='<p class="muted">این محصول فعلاً تنوع مستقلی ندارد.</p>';
}
async function saveProductVariants(productId){
 const host=$("#productVariantRows");if(!host)return;
 const existing=await window.nigaSupabase.from("product_variants").select("id").eq("product_id",productId);
 if(existing.error)throw existing.error;
 const rows=[...host.querySelectorAll("[data-variant-row]")],payload=[];
 for(let index=0;index<rows.length;index++){
  const row=rows[index],value=key=>String(row.querySelector('[data-variant-field="'+key+'"]')?.value||"").trim();
  const options={};for(const key of ["color","size","model"]){const v=value(key);if(v)options[key]=v}
  const sku=value("sku")||null,priceText=value("price"),stockText=value("stock"),price=priceText===""?null:Number(priceText),stock=Number(stockText);
  if(!Object.keys(options).length)throw new Error("برای هر تنوع حداقل یکی از رنگ، سایز یا مدل را وارد کن.");
  if(price!==null&&(!Number.isFinite(price)||price<0))throw new Error("قیمت تنوع معتبر نیست.");
  if(stockText===""||!Number.isInteger(stock)||stock<0)throw new Error("موجودی هر تنوع باید عدد صحیح صفر یا بیشتر باشد.");
  payload.push({...(row.dataset.variantId?{id:row.dataset.variantId}:{}),product_id:productId,sku,options,price,stock,is_active:true,sort_order:index});
 }
 const keep=new Set(payload.map(item=>item.id).filter(Boolean));
 const removed=(existing.data||[]).map(item=>item.id).filter(id=>!keep.has(id));
 // CHANGED: persist validated variants before removing old rows.
 if(payload.length){const {error}=await window.nigaSupabase.from("product_variants").upsert(payload,{onConflict:"id"});if(error)throw error}
 if(removed.length){const {error}=await window.nigaSupabase.from("product_variants").delete().in("id",removed);if(error)throw error}
}
async function editProduct(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;const f=$("#productAdminForm");for(const key of ["id","name","category","stock","imageUrl","description"])f.elements[key].value=p[key]??"";f.elements.priceToman.value=p.compareAtPrice&&p.compareAtPrice>p.priceToman?p.compareAtPrice:p.priceToman;f.elements.discountPercent.value=p.compareAtPrice&&p.compareAtPrice>p.priceToman?Math.round((1-p.priceToman/p.compareAtPrice)*100):0;await loadProductVariantEditor(id);$("#adminProductFeedback").textContent="اطلاعات محصول و تنوع‌ها برای ویرایش بارگذاری شدند.";$("#adminSection").scrollIntoView({behavior:"smooth"})}
async function saveProduct(e){
 e.preventDefault();
 const client=window.nigaSupabase,feedback=$("#adminProductFeedback");
 if(!client||current?.role!=="ADMIN"){feedback.textContent="برای ذخیره محصول باید با حساب مدیر وارد شده باشی.";return}
 const form=e.currentTarget,f=new FormData(form),id=String(f.get("id")||"").trim(),name=String(f.get("name")||"").trim(),categoryName=String(f.get("category")||"").trim()||"اکسسوری و هدایا",basePrice=Number(f.get("priceToman")),discountPercent=Number(f.get("discountPercent")||0),price=Math.round(basePrice*(100-discountPercent)/100),stockValue=String(f.get("stock")??""),stock=stockValue===""?null:Number(stockValue),imageInput=String(f.get("imageUrl")||"").trim(),file=f.get("imageFile"),description=String(f.get("description")||"").trim();
 if(imageInput&&!safeImageUrl(imageInput)){feedback.textContent="آدرس تصویر باید HTTP/HTTPS یا مسیر محلی معتبر باشد.";return}
 if(name.length<2||!Number.isFinite(basePrice)||basePrice<0||!Number.isInteger(discountPercent)||discountPercent<0||discountPercent>99||(stock!==null&&(!Number.isInteger(stock)||stock<0))){feedback.textContent="نام، قیمت یا موجودی محصول معتبر نیست.";return}
 const allowedTypes={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif"};
 if(file&&file.size>0&&(!allowedTypes[file.type]||file.size>5*1024*1024)){feedback.textContent="تصویر باید JPG، PNG، WEBP یا AVIF و حداکثر ۵ مگابایت باشد.";return}
 const button=form.querySelector('button[type="submit"],button:not([type])');
 if(button)button.disabled=true;
 feedback.textContent="در حال ذخیره در پایگاه داده...";
 try{
  let categoryRow=categories.find(item=>String(item.name).trim().toLocaleLowerCase("fa")===categoryName.toLocaleLowerCase("fa"));
  if(!categoryRow){
   const {data,error}=await client.from("categories").insert({name:categoryName,slug:"category-"+crypto.randomUUID().slice(0,12),is_active:true,sort_order:categories.length+1}).select("id,name,slug,is_active,sort_order").single();
   if(error)throw error;
   categoryRow=data;categories.push(data);write("niga-demo-categories",categories);
  }
  const existing=products.find(item=>String(item.id)===id);
  let imageUrl=imageInput?safeImageUrl(imageInput):safeImageUrl(existing?.imageUrl)||null;
  if(file&&file.size>0){
   feedback.textContent="در حال بارگذاری تصویر محصول...";
   const filePath=current.id+"/"+crypto.randomUUID()+"."+allowedTypes[file.type];
   const {error:uploadError}=await client.storage.from("niga-products").upload(filePath,file,{cacheControl:"3600",upsert:false,contentType:file.type});
   if(uploadError)throw uploadError;
   const {data:publicData}=client.storage.from("niga-products").getPublicUrl(filePath);
   imageUrl=publicData.publicUrl;
  }
  const payload={category_id:categoryRow.id,name,slug:existing?.slug||("product-"+crypto.randomUUID().slice(0,12)),description,price,compare_at_price:discountPercent>0?basePrice:null,stock,image_url:imageUrl,is_active:existing?existing.active!==false:true,is_featured:existing?.featured===true};
  const result=id?await client.from("products").update(payload).eq("id",id).select("id").single():await client.from("products").insert(payload).select("id").single();
  if(result.error)throw result.error;
  await loadCatalogFromSupabase();
  form.reset();
  feedback.textContent="محصول با موفقیت در پایگاه داده ذخیره شد.";
  toast("محصول ذخیره شد.");
 }catch(error){
  feedback.textContent="ذخیره محصول انجام نشد: "+(error.message||"خطای ارتباط با سرور");
  console.error("Save product:",error);
 }finally{if(button)button.disabled=false}
}
let checkoutShippingMethods=[];
async function loadCheckoutShippingMethods(){
 const host=$("#checkoutShippingMethods"),price=$("#checkoutShippingPrice");if(!host)return;
 host.innerHTML='<p class="muted">در حال دریافت روش‌های ارسال...</p>';
 try{
  const {data,error}=await window.nigaSupabase.from("shipping_methods").select("id,name,price,description").eq("is_active",true).order("sort_order").order("name");
  if(error)throw error;checkoutShippingMethods=data||[];
  if(!checkoutShippingMethods.length){host.innerHTML='<p class="form-feedback">فعلاً روش ارسالی فعال نیست؛ برای ثبت سفارش با فروشگاه تماس بگیر.</p>';price.textContent="—";return;}
  host.innerHTML=checkoutShippingMethods.map(method=>'<label class="shipping-method-option"><input type="radio" name="shippingMethod" value="'+esc(method.id)+'"><span><b>'+esc(method.name)+'</b><small>'+esc(method.description||"ارسال به نشانی ثبت‌شده")+'</small></span><strong>'+money(method.price)+'</strong></label>').join("");
  host.querySelectorAll('input[name="shippingMethod"]').forEach(input=>input.addEventListener("change",updateCheckoutShippingPrice));
  price.textContent="انتخاب نشده";
 }catch(error){checkoutShippingMethods=[];host.innerHTML='<p class="form-feedback">دریافت روش‌های ارسال ناموفق بود: '+esc(error.message||"خطای سرور")+'</p>';price.textContent="—";}
}
function updateCheckoutShippingPrice(){
 const selected=$("#checkoutShippingMethods input[name='shippingMethod']:checked");
 const method=checkoutShippingMethods.find(item=>item.id===selected?.value);
 $("#checkoutShippingPrice").textContent=method?money(method.price):"انتخاب نشده";
}
async function checkout(e){
 e.preventDefault();
 const form=e.currentTarget;
 const feedback=$("#checkoutFeedback");
 if(!current){feedback.textContent="ابتدا وارد حساب کاربری شو.";return}
 const items=cartProducts();
 if(!items.length){feedback.textContent="سبد خرید خالی است.";return}
 if(items.some(p=>!p.priceToman)){feedback.textContent="قیمت یکی از محصولات مشخص نشده است.";return}
 const f=new FormData(form),customerName=String(f.get("fullName")||"").trim(),phone=String(f.get("phone")||"").trim(),address=String(f.get("address")||"").trim(),note=String(f.get("note")||"").trim();
 if(customerName.length<2||address.length<8||phone.replace(/[^0-9۰-۹]/g,"").length<8){feedback.textContent="نام، شماره تماس و نشانی معتبر وارد کن.";return}
 if(!f.get("shippingMethod")){feedback.textContent="روش ارسال را انتخاب کن.";return;}
 const client=window.nigaSupabase;
 if(!client){feedback.textContent="اتصال به پایگاه داده برقرار نیست.";return}
 const submit=form.querySelector('button[type="submit"]');
 if(submit)submit.disabled=true;
 feedback.textContent="در حال بررسی موجودی و ثبت امن سفارش...";
 try{
  const applied=read("niga-demo-applied-coupon",null);
  const {data,error}=await client.rpc("place_order",{
   p_items:items.map(item=>({product_id:item.id,variant_id:item.variant?.id||null,quantity:item.qty})),
   p_customer_name:customerName,
   p_customer_phone:phone,
   p_shipping_address:{address},
   p_notes:note||null,
   p_coupon_code:applied?.code||null,
   p_shipping_method_id:String(f.get("shippingMethod")||"")||null
  });
  if(error)throw error;
  const created=Array.isArray(data)?data[0]:data;
  if(!created?.order_number)throw new Error("پاسخ ثبت سفارش از سرور کامل نبود.");
  cart=[];
  localStorage.removeItem("niga-demo-applied-coupon");
  persist();
  feedback.textContent="سفارش #"+created.order_number+" با موفقیت در سرور ثبت شد.";
  toast("سفارش با موفقیت ثبت شد.");
  // A committed order must not be reported as failed because a later UI refresh fails.
  await Promise.allSettled([loadOrdersFromSupabase(),loadCatalogFromSupabase()]);
  renderCart();renderMyOrders();renderAdminOrders();
  setTimeout(()=>{
   const modal=$("#checkoutModal");
   if(modal?.open)modal.close();
   openAccount();
  },900);
 }catch(error){
  feedback.textContent=error.message||"ثبت سفارش انجام نشد.";
  console.error("Checkout:",error);
 }finally{if(submit)submit.disabled=false}
}
async function contact(e){
 e.preventDefault();
 const form=e.currentTarget,feedback=$("#contactFeedback"),f=new FormData(form),client=window.nigaSupabase;
 if(!current||!client){feedback.textContent="برای ارسال پیام ابتدا وارد حساب کاربری شو.";openAccount();return}
 const subject=String(f.get("subject")||"").trim(),message=String(f.get("message")||"").trim();
 if(subject.length<2||message.length<5){feedback.textContent="موضوع و متن پیام را کامل وارد کن.";return}
 const button=form.querySelector('button[type="submit"]');if(button)button.disabled=true;
 feedback.textContent="در حال ارسال پیام به پشتیبانی...";
 try{
  const {error}=await client.from("support_messages").insert({user_id:current.id,customer_name:current.name,customer_email:current.email,subject,message});
  if(error)throw error;
  feedback.textContent="پیامت با موفقیت برای پشتیبانی ارسال شد.";form.reset();
 }catch(error){feedback.textContent=error.message||"ارسال پیام انجام نشد."}
 finally{if(button)button.disabled=false}
}
document.addEventListener("submit",async e=>{
 const form=e.target.closest("[data-return-form]");if(!form)return;e.preventDefault();
 const feedback=form.querySelector(".return-feedback"),button=form.querySelector('button[type="submit"]');
 if(!current||!window.nigaSupabase){feedback.textContent="برای ثبت درخواست ابتدا وارد حساب شو.";return}
 const data=new FormData(form),quantity=Number(data.get("quantity")),max=Number(form.dataset.maxQuantity),reason=String(data.get("reason")||"").trim(),details=String(data.get("details")||"").trim(),file=data.get("evidence");
 if(!Number.isInteger(quantity)||quantity<1||quantity>max||reason.length<3||details.length>1000){feedback.textContent="اطلاعات درخواست معتبر نیست.";return}
 if(file&&file.size>5*1024*1024){feedback.textContent="حجم تصویر نباید بیشتر از ۵ مگابایت باشد.";return}
 if(file&&file.size&&!["image/jpeg","image/png","image/webp"].includes(file.type)){feedback.textContent="فرمت تصویر باید JPG، PNG یا WebP باشد.";return}
 button.disabled=true;feedback.textContent="در حال ثبت درخواست...";
 const requestId=crypto.randomUUID();let evidencePath=null;
 try{
  if(file&&file.size){
   const extension=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp"})[file.type],path=current.id+"/"+requestId+"/evidence."+extension;
   const {error:uploadError}=await window.nigaSupabase.storage.from("niga-return-evidence").upload(path,file,{contentType:file.type,upsert:false});
   if(uploadError)throw uploadError;evidencePath=path;
  }
  const {error}=await window.nigaSupabase.from("return_requests").insert({id:requestId,order_id:form.dataset.orderId,order_item_id:form.dataset.orderItemId,user_id:current.id,request_type:data.get("requestType"),quantity,reason,details:details||null,evidence_path:evidencePath});
  if(error)throw error;
  feedback.textContent="درخواست با موفقیت ثبت شد. وضعیت آن از همین قسمت قابل پیگیری است.";
  await loadOrdersFromSupabase();
 }catch(error){
  if(evidencePath)await window.nigaSupabase.storage.from("niga-return-evidence").remove([evidencePath]).catch(()=>{});
  feedback.textContent=error.message||"ثبت درخواست انجام نشد.";
 }finally{button.disabled=false}
});
document.addEventListener("submit",async e=>{
 const form=e.target.closest("[data-review-form]");if(!form)return;e.preventDefault();
 if(!current||!window.nigaSupabase){toast("برای ثبت نظر ابتدا وارد حساب شو.");openAccount();return}
 const productId=String(form.dataset.reviewForm),data=new FormData(form),comment=String(data.get("comment")||"").trim(),rating=Number(data.get("rating"));
 if(comment.length<3||comment.length>700||rating<1||rating>5){toast("متن نظر یا امتیاز معتبر نیست.");return}
 try{
  const {error}=await window.nigaSupabase.from("reviews").insert({product_id:productId,user_id:current.id,rating,comment,is_approved:false});
  if(error)throw error;
  toast("دیدگاهت ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.");
 }catch(error){toast(error.message||"ثبت دیدگاه انجام نشد.")}
});
document.addEventListener("click",e=>{const login=e.target.closest("[data-review-login]");if(login){openAccount();return}const fav=e.target.closest("[data-favorite]");if(fav){const id=String(fav.dataset.favorite);favorites=favorites.map(String).includes(id)?favorites.filter(x=>String(x)!==id):[...favorites,id];renderProducts();toast(favorites.map(String).includes(id)?"به علاقه‌مندی‌ها اضافه شد.":"از علاقه‌مندی‌ها حذف شد.");return}const a=e.target.closest("[data-add]");if(a){add(a.dataset.add);return}const q=e.target.closest("[data-qty]");if(q){const key=String(q.dataset.qty),item=cart.find(x=>String(x.id)+"::"+String(x.variantId||"")===key);if(item){const delta=Number(q.dataset.delta);if(delta>0&&item.variantId&&item.variantStock!=null&&item.qty>=Number(item.variantStock)){toast("موجودی این تنوع کافی نیست.");return}item.qty+=delta;if(item.qty<1)cart=cart.filter(x=>String(x.id)+"::"+String(x.variantId||"")!==key);renderCart()}return}const r=e.target.closest("[data-remove]");if(r){cart=cart.filter(x=>String(x.id)+"::"+String(x.variantId||"")!==String(r.dataset.remove));renderCart();return}const c=e.target.closest("[data-close]");if(c){$("#"+c.dataset.close).close();return}const edit=e.target.closest("[data-edit-product]");if(edit){editProduct(edit.dataset.editProduct);return}const del=e.target.closest("[data-delete-product]");if(del&&current?.role==="ADMIN"){deleteProduct(del.dataset.deleteProduct);return}const toggle=e.target.closest("[data-toggle-product]");if(toggle&&current?.role==="ADMIN"){toggleProductActive(toggle.dataset.toggleProduct)}});
document.addEventListener("click",e=>{const card=e.target.closest("[data-product-card]");if(!card||e.target.closest("button,a,input,textarea,select,summary,form,details"))return;location.href="product.html?id="+encodeURIComponent(card.dataset.productCard)});
document.addEventListener("keydown",e=>{const card=e.target.closest("[data-product-card]");if(card&&!e.target.closest("button,a,input,textarea,select,summary,form,details")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();location.href="product.html?id="+encodeURIComponent(card.dataset.productCard)}});
document.addEventListener("click",async e=>{
 const button=e.target.closest("[data-save-shipping]");
 if(!button||current?.role!=="ADMIN")return;
 const card=button.closest("[data-order-shipping]");
 const order=orders.find(item=>String(item.id)===String(button.dataset.saveShipping));
 if(!card||!order)return;
 const carrier=String(card.querySelector("[data-shipping-carrier]")?.value||"").trim();
 const tracking=String(card.querySelector("[data-tracking-number]")?.value||"").trim();
 const rawUrl=String(card.querySelector("[data-tracking-url]")?.value||"").trim();
 if(carrier&&(carrier.length<2||carrier.length>80)){toast("نام شرکت حمل باید بین ۲ تا ۸۰ نویسه باشد.");return;}
 if(tracking.length>120){toast("کد رهگیری حداکثر ۱۲۰ نویسه است.");return;}
 let trackingUrl=null;
 if(rawUrl){try{const parsed=new URL(rawUrl);if(!["http:","https:"].includes(parsed.protocol))throw new Error();trackingUrl=parsed.href;}catch(_error){toast("لینک رهگیری باید یک نشانی معتبر HTTP یا HTTPS باشد.");return;}}
 button.disabled=true;
 try{
  const {error}=await window.nigaSupabase.from("orders").update({shipping_carrier:carrier||null,tracking_number:tracking||null,tracking_url:trackingUrl}).eq("id",order.uuid);
  if(error)throw error;
  await loadOrdersFromSupabase();
  toast("اطلاعات ارسال و رهگیری ذخیره شد.");
 }catch(error){toast("ذخیره اطلاعات ارسال ناموفق بود: "+(error.message||"خطای سرور"));}
 finally{button.disabled=false;}
});
document.addEventListener("change",async e=>{
 const paymentSelect=e.target.closest("[data-order-payment]");
 if(paymentSelect&&current?.role==="ADMIN"){
  const order=orders.find(item=>String(item.id)===String(paymentSelect.dataset.orderPayment));
  if(!order)return;
  const previous=order.paymentStatus||"unpaid",next=paymentSelect.value;
  if(previous===next)return;
  paymentSelect.disabled=true;
  try{
   const {error}=await window.nigaSupabase.from("orders").update({payment_status:next}).eq("id",order.uuid);
   if(error)throw error;
   await loadOrdersFromSupabase();
   toast(next==="paid"?"پرداخت تأیید شد؛ در صورت تکمیل و تحویل سفارش، امتیاز آن ثبت می‌شود.":next==="refunded"?"استرداد پرداخت ثبت شد و امتیازهای مربوطه برگشت داده می‌شوند.":"وضعیت پرداخت به‌روزرسانی شد.");
  }catch(error){
   paymentSelect.value=previous;
   toast("تغییر وضعیت پرداخت انجام نشد: "+(error.message||"خطای سرور"));
  }finally{paymentSelect.disabled=false}
  return;
 }
 const select=e.target.closest("[data-order-status]");
 if(!select||current?.role!=="ADMIN")return;
 const order=orders.find(item=>String(item.id)===String(select.dataset.orderStatus));
 if(!order)return;
 const next=select.value,previous=order.status||"PENDING";
 if(previous===next)return;
 const statusMap={PENDING:"pending",PROCESSING:"processing",SHIPPED:"shipped",COMPLETED:"delivered",CANCELLED:"cancelled"};
 select.disabled=true;
 try{
  const {error}=await window.nigaSupabase.from("orders").update({status:statusMap[next]}).eq("id",order.uuid);
  if(error)throw error;
  await loadOrdersFromSupabase();
  toast("وضعیت سفارش در پایگاه داده به‌روزرسانی شد.");
 }catch(error){
  select.value=previous;
  toast("تغییر وضعیت انجام نشد: "+(error.message||"خطای سرور"));
 }finally{select.disabled=false}
});
$("#mobileMenu").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));$$("#mainNav a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
$("#cartOpen").addEventListener("click",()=>{$("#cartOverlay").classList.add("show");$("#cartOverlay").setAttribute("aria-hidden","false")});function closeCart(){$("#cartOverlay").classList.remove("show");$("#cartOverlay").setAttribute("aria-hidden","true")}$("#cartClose").addEventListener("click",closeCart);$("#cartOverlay").addEventListener("click",e=>{if(e.target.id==="cartOverlay")closeCart()});
$("#accountOpen").addEventListener("click",openAccount);$("#footerAccount").addEventListener("click",openAccount);$("#footerAccountHeading").addEventListener("click",openAccount);$("#accountModal").querySelectorAll("[data-customer-view]").forEach(button=>button.addEventListener("click",()=>setCustomerView(button.dataset.customerView)));$("#footerOrders").addEventListener("click",()=>openAccount("orders"));$("#switchAuth").addEventListener("click",()=>setMode(authMode==="login"?"register":"login"));$("#authForm").addEventListener("submit",submitAuth);$("#contactForm").addEventListener("submit",contact);$("#checkoutForm").addEventListener("submit",checkout);$("#productAdminForm").addEventListener("submit",saveProduct);$("#addProductVariant")?.addEventListener("click",()=>addVariantEditorRow());$("#productVariantRows")?.addEventListener("click",e=>{if(e.target.closest("[data-remove-variant]")){e.target.closest("[data-variant-row]")?.remove();if(!$("#productVariantRows").querySelector("[data-variant-row]"))$("#productVariantRows").innerHTML='<p class="muted">این محصول فعلاً تنوع مستقلی ندارد.</p>'}});
$("#checkoutOpen").addEventListener("click",()=>{closeCart();if(!current){toast("برای ثبت سفارش ابتدا وارد حساب شو.");openAccount();return}if(!cart.length){toast("سبد خرید خالی است.");return}$("#checkoutModal").showModal();loadCheckoutShippingMethods()});
$("#logoutButton").addEventListener("click",async()=>{if(window.nigaSupabase)await window.nigaSupabase.auth.signOut();current=null;authResolved=true;persist();if(isAdminPage){if(window.parent!==window)window.parent.location.replace("index.html");else location.replace("index.html");return}syncAccount();toast("از حساب خارج شدی.")});
$("#searchInput").addEventListener("input",renderProducts);$("#sortProducts").addEventListener("change",renderProducts);$("#categoryFilters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;category=b.dataset.category;$$(".filter-chip").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
async function loadOrdersFromSupabase(){
 const client=window.nigaSupabase;
 if(!client||!current)return;
 const userId=current.id,userEmail=current.email; // CHANGED
 const {data,error}=await client.from("orders").select("id,order_number,user_id,status,payment_status,coupon_id,customer_name,customer_phone,shipping_address,shipping_method_name,shipping_carrier,tracking_number,tracking_url,subtotal,discount_amount,shipping_cost,total,refunded_amount,notes,created_at,order_items(id,product_id,product_name,product_image,unit_price,quantity,line_total,variant_id,variant_options,variant_sku),order_status_history(id,status,note,created_at),return_requests(id,order_item_id,request_type,quantity,reason,details,status,admin_note,evidence_path,refund_amount,refunded_at,created_at)").order("created_at",{ascending:false});
 if(error)throw error;
 if(current?.id!==userId)return; // CHANGED
 orders=(data||[]).map(row=>({
  id:Number(row.order_number),uuid:row.id,userEmail:row.user_id===userId?userEmail:row.user_id, // CHANGED
  paymentStatus:row.payment_status||"unpaid",couponId:row.coupon_id||null,
  customerName:row.customer_name,phone:row.customer_phone,
  address:row.shipping_address?.address||"",note:row.notes||"",
  shippingCarrier:row.shipping_carrier||"",trackingNumber:row.tracking_number||"",trackingUrl:row.tracking_url||"",
  shippingMethodName:row.shipping_method_name||"",shippingCostToman:Number(row.shipping_cost)||0,
  subtotalToman:Number(row.subtotal)||0,discountToman:Number(row.discount_amount)||0,
  totalToman:Number(row.total)||0,refundedAmountToman:Number(row.refunded_amount)||0,
  status:({pending:"PENDING",confirmed:"PROCESSING",processing:"PROCESSING",shipped:"SHIPPED",delivered:"COMPLETED",partially_returned:"PARTIALLY_RETURNED",returned:"RETURNED",cancelled:"CANCELLED"})[row.status]||"PENDING",
  createdAt:row.created_at,
  history:(row.order_status_history||[]).slice().sort((a,b)=>new Date(a.created_at)-new Date(b.created_at)).map(entry=>({status:entry.status,note:entry.note||"",createdAt:entry.created_at})),
  items:(row.order_items||[]).map(item=>({id:item.id,productId:item.product_id,variantId:item.variant_id,variantOptions:item.variant_options||{},variantSku:item.variant_sku,name:item.product_name,imageUrl:item.product_image,priceToman:Number(item.unit_price)||0,quantity:Number(item.quantity)||1})),returnRequests:row.return_requests||[]
 }));
 write(KEYS.orders,orders);
 renderMyOrders();renderAdminOrders();
 window.dispatchEvent(new CustomEvent("niga:catalog-updated"));
}
async function setAuthenticatedUser(user,expectedVersion=null){if(!user){current=null;persist();return}const {data:profile,error}=await window.nigaSupabase.from("profiles").select("id,full_name,role,phone").eq("id",user.id).single();if(error)throw error;if(expectedVersion!==null&&expectedVersion!==authEventVersion)return;current={id:user.id,name:profile.full_name||user.email.split("@")[0],email:user.email,role:profile.role==="admin"?"ADMIN":"CUSTOMER",phone:profile.phone||""};persist()} // CHANGED
function mapProductRow(row,categoryMap){return{id:row.id,slug:row.slug,categoryId:row.category_id||null,name:row.name,description:row.description||"",category:categoryMap.get(row.category_id)||"سایر",priceToman:Number(row.price)||0,compareAtPrice:row.compare_at_price==null?null:Number(row.compare_at_price),stock:row.stock,imageUrl:row.image_url||"",active:row.is_active!==false,featured:row.is_featured===true,createdAt:row.created_at}}
async function loadCatalogFromSupabase(){const client=window.nigaSupabase;if(!client)return;const [categoryResult,productResult,variantResult]=await Promise.all([client.from("categories").select("id,name,slug,is_active,sort_order").order("sort_order",{ascending:true}),client.from("products").select("id,category_id,name,slug,description,price,compare_at_price,stock,image_url,is_active,is_featured,created_at").order("created_at",{ascending:false}),client.from("product_variants").select("id,product_id,sku,options,price,stock,image_url,is_active,sort_order").eq("is_active",true).order("sort_order",{ascending:true})]);if(categoryResult.error)throw categoryResult.error;if(productResult.error)throw productResult.error;if(variantResult.error)throw variantResult.error;const categoryRows=categoryResult.data||[],productRows=productResult.data||[],variantRows=variantResult.data||[];const categoryMap=new Map(categoryRows.map(item=>[item.id,item.name]));categories=categoryRows;write("niga-demo-categories",categories);products=productRows.map(row=>({...mapProductRow(row,categoryMap),variants:variantRows.filter(v=>String(v.product_id)===String(row.id))}));write(KEYS.products,products);const filters=$("#categoryFilters");if(filters){filters.innerHTML='<button class="filter-chip active" data-category="all">همه</button>'+(categories.filter(item=>item.is_active!==false).map(item=>'<button class="filter-chip" data-category="'+esc(item.name)+'">'+esc(item.name)+'</button>').join(""))}renderProducts();window.dispatchEvent(new CustomEvent("niga:catalog-updated"))}
window.nigaReloadCatalog=loadCatalogFromSupabase;
async function initializeAuth(){const client=window.nigaSupabase;if(!client){authResolved=true;$("#apiNote").textContent=window.nigaSupabaseError||"اتصال به پایگاه داده در دسترس نیست.";syncAccount();return}client.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"){authEventVersion++;current=null;authResolved=true;persist();syncAccount();if(isAdminPage)location.replace("../index.html");return}if(["SIGNED_IN","TOKEN_REFRESHED","USER_UPDATED"].includes(event)&&session?.user){const version=++authEventVersion;queueMicrotask(async()=>{try{await setAuthenticatedUser(session.user,version);if(version!==authEventVersion)return;authResolved=true;syncAccount();await loadOrdersFromSupabase()}catch(error){if(version!==authEventVersion)return;console.error("Auth state synchronization:",error);current=null;persist();authResolved=true;syncAccount()}})}});const catalogTask=loadCatalogFromSupabase().catch(error=>{console.error("Catalog load failed:",error);$("#apiNote").textContent="بارگذاری محصولات ناموفق بود: "+(error.message||"خطای ارتباط")});const initialAuthVersion=authEventVersion;try{const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session?.user)await setAuthenticatedUser(data.session.user,initialAuthVersion);else if(initialAuthVersion===authEventVersion){current=null;persist()}}catch(error){console.error("Auth initialization:",error);if(initialAuthVersion===authEventVersion){current=null;persist()}}authResolved=true;syncAccount();if(current){try{await loadOrdersFromSupabase()}catch(error){console.error("Orders load failed:",error)}}await catalogTask} // CHANGED
document.addEventListener("click",event=>{const invoiceButton=event.target.closest("[data-invoice-id]");if(invoiceButton)printInvoice(invoiceButton.dataset.invoiceId)});
const profileForm=$("#profileForm");
profileForm?.addEventListener("submit",saveCustomerProfile);
profileForm?.addEventListener("input",()=>{const feedback=$("#profileFeedback"),button=profileForm.querySelector('button[type="submit"]');if(feedback?.classList.contains("is-success")){feedback.textContent="تغییرات جدید هنوز ذخیره نشده‌اند؛ برای ثبت آن‌ها دکمه ذخیره را بزن.";feedback.className="form-feedback"}if(button&&button.textContent==="ذخیره شد")button.textContent="ذخیره اطلاعات"});
persist();setMode("login");renderProducts();renderCart();initializeAuth();
})();