(async() => {"use strict";
const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value==null?fallback:value}catch{return fallback}};
const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const money=n=>new Intl.NumberFormat("fa-IR").format(Number(n)||0)+" تومان";
const number=n=>new Intl.NumberFormat("fa-IR").format(Number(n)||0);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeImageUrl=value=>{const raw=String(value??"").trim();if(!raw)return "";try{const parsed=new URL(raw,location.href);if(!["http:","https:"].includes(parsed.protocol))return "";return /^[a-z][a-z\d+.-]*:/i.test(raw)||raw.startsWith("//")?parsed.href:raw}catch{return ""}};
const productImageFallback=p=>{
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
};
const guardSlowImages=root=>{
 if(!root)return;
 root.querySelectorAll("img[data-fallback]").forEach(img=>{
  const fallback=img.dataset.fallback;
  if(!fallback)return;
  const timer=setTimeout(()=>{if(!img.complete||img.naturalWidth===0){img.onerror=null;img.src=fallback}},8000);
  img.addEventListener("load",()=>clearTimeout(timer),{once:true});
  img.addEventListener("error",()=>clearTimeout(timer),{once:true});
 });
};
const id=String(new URLSearchParams(location.search).get("id")||"");
const defaultProducts=[{"id":1,"name":"پوستر انیمه نیگا","description":"پوستر کلکسیونی از دنیای انیمه؛ مناسب اتاق و میز کار.","category":"پوستر انیمه","priceToman":280000,"stock":20,"imageUrl":"assets/images/product-poster-01.svg","active":true},{"id":2,"name":"قاب گوشی طرح انیمه","description":"قاب گوشی با طرح انیمه؛ انتخابی جذاب برای استفاده روزمره.","category":"اکسسوری موبایل","priceToman":550000,"stock":15,"imageUrl":"assets/images/product-phonecase-02.svg","active":true},{"id":3,"name":"پوستر کلکسیونی انیمه","description":"یک طرح هنری برای طرفداران انیمه و تزئین فضای شخصی.","category":"پوستر انیمه","priceToman":220000,"stock":18,"imageUrl":"assets/images/product-artprint-03.svg","active":true},{"id":4,"name":"استیکر پک انیمه","description":"مجموعه استیکرهای رنگی برای لپ‌تاپ، دفتر و وسایل شخصی.","category":"سایر","priceToman":95000,"stock":40,"imageUrl":"assets/images/product-stickers-04.svg","active":true},{"id":5,"name":"دفترچه یادداشت انیمه","description":"دفترچه جمع‌وجور برای یادداشت‌های روزانه و طراحی.","category":"سایر","priceToman":185000,"stock":25,"imageUrl":"assets/images/product-notebook-05.svg","active":true},{"id":6,"name":"پد موس طرح انیمه","description":"پد موس با طرح انیمه برای میز کار و گیمینگ.","category":"اکسسوری موبایل","priceToman":320000,"stock":12,"imageUrl":"assets/images/product-mousepad-06.svg","active":true},{"id":7,"name":"جاکلیدی کلکسیونی","description":"اکسسوری کوچک و دوست‌داشتنی برای کلید و کیف.","category":"سایر","priceToman":125000,"stock":30,"imageUrl":"assets/images/product-keychain-07.svg","active":true},{"id":8,"name":"تابلو دکوراتیو انیمه","description":"تابلوی تزئینی برای کامل‌کردن دکور اتاق طرفداران انیمه.","category":"پوستر انیمه","priceToman":490000,"stock":8,"imageUrl":"assets/images/product-frame-08.svg","active":true},{"id":9,"name":"کیف پارچه‌ای انیمه","description":"کیف سبک روزمره با حال‌وهوای دنیای انیمه.","category":"سایر","priceToman":390000,"stock":10,"imageUrl":"assets/images/product-tote-09.svg","active":true},{"id":10,"name":"ماگ طرح انیمه","description":"ماگ مناسب نوشیدنی‌های گرم و میز کار طرفداران انیمه.","category":"سایر","priceToman":280000,"stock":16,"imageUrl":"assets/images/product-mug-10.svg","active":true}];
let products=read("niga-demo-products",defaultProducts);if(!Array.isArray(products))products=[];defaultProducts.forEach(item=>{if(!products.some(p=>String(p.id)===String(item.id)))products.push({...item})});const imageRefresh={"1":"https://vograce.com/cdn/shop/files/Customposterssupportbanneranimeposterspropagandapostershandbannerposters1.jpg?v=1773256076&width=1080","2":"https://www.dreamnews.jp/press/0000302945/images/bodyimage2","3":"https://vograce.com/cdn/shop/files/Customposterssupportbanneranimeposterspropagandapostershandbannerposters2.jpg?v=1773256077&width=1000","4":"https://vograce.com/de/cdn/shop/products/StickerSampleBox720_5.jpg?v=1773238022&width=1080","5":"https://vograce.com/cdn/shop/products/custom-spiral-notebooks-vograce-1.jpg?v=1773236149&width=1080","6":"https://content.rozetka.com.ua/goods/images/big/407943808.jpg","7":"https://vograce.com/de/cdn/shop/files/CustomSyntheticWoodenKeychains8002601081.jpg?v=1773259036&width=1080","8":"https://vograce.com/cdn/shop/files/Customposterssupportbanneranimeposterspropagandapostershandbannerposters2.jpg?v=1773256077&width=1000","9":"https://vograce.com/cdn/shop/products/custom-canvas-tote-bags-vograce-1.jpg?v=1773235778&width=1080","10":"https://sw6.elbenwald.de/thumbnail/fc/dc/5d/1676418123/E1073882_6_1920x1920.jpg"};const previousLocalProductImages={"1":"assets/images/gojo-poster.webp","2":"assets/images/deku-phone.webp","3":"assets/images/images-1.webp","4":"assets/images/images-2.webp","5":"assets/images/images-3.webp","6":"assets/images/images-4.webp","7":"assets/images/images-5.webp","8":"assets/images/images-6.webp","9":"assets/images/images-7.webp","10":"assets/images/images-8.webp"};const localProductImages={"1":"assets/images/product-poster-01.svg","2":"assets/images/product-phonecase-02.svg","3":"assets/images/product-artprint-03.svg","4":"assets/images/product-stickers-04.svg","5":"assets/images/product-notebook-05.svg","6":"assets/images/product-mousepad-06.svg","7":"assets/images/product-keychain-07.svg","8":"assets/images/product-frame-08.svg","9":"assets/images/product-tote-09.svg","10":"assets/images/product-mug-10.svg"};products.forEach(p=>{const id=Number(p.id);if(localProductImages[id]&&(p.imageUrl===imageRefresh[id]||p.imageUrl===previousLocalProductImages[id]))p.imageUrl=localProductImages[id]});write("niga-demo-products",products);
const client=window.nigaSupabase;
if(client&&id){
 try{
  const {data:row,error}=await client.from("products").select("id,category_id,name,slug,description,price,compare_at_price,stock,image_url,is_active,is_featured,created_at").eq("id",id).eq("is_active",true).maybeSingle();
  if(error)throw error;
  if(row){
   let categoryName="سایر";
   if(row.category_id){const {data:cat,error:catError}=await client.from("categories").select("name").eq("id",row.category_id).maybeSingle();if(!catError&&cat)categoryName=cat.name}
   const mapped={id:row.id,slug:row.slug,categoryId:row.category_id,name:row.name,description:row.description||"",category:categoryName,priceToman:Number(row.price)||0,compareAtPrice:row.compare_at_price==null?null:Number(row.compare_at_price),stock:row.stock,imageUrl:row.image_url||"",active:row.is_active!==false,featured:row.is_featured===true,createdAt:row.created_at};
   products=products.filter(item=>String(item.id)!==id);products.push(mapped);write("niga-demo-products",products);
  }else{products=products.filter(item=>String(item.id)!==id);write("niga-demo-products",products)}
 }catch(error){console.error("Could not load product from Supabase:",error)}
}
const product=products.find(p=>String(p.id)===id&&p.active!==false);
let productVariants=[];
if(window.nigaSupabase&&id){
 try{const {data,error}=await window.nigaSupabase.from("product_variants").select("id,sku,options,price,stock,image_url").eq("product_id",id).eq("is_active",true).order("sort_order",{ascending:true});if(error)throw error;productVariants=data||[]}
 catch(error){console.error("Variant load:",error)}
}
let reviews=[];
if(window.nigaSupabase&&id){
 try{
  const {data,error}=await window.nigaSupabase.from("reviews").select("id,rating,comment,created_at,user_id").eq("product_id",id).eq("is_approved",true).order("created_at",{ascending:false});
  if(error)throw error;
  reviews=(data||[]).map(r=>({id:r.id,productId:id,userId:r.user_id,name:"خریدار نیگا",rating:r.rating,comment:r.comment,createdAt:new Date(r.created_at).getTime()}));
 }catch(error){console.error("Review load:",error)}
}
const favorites=read("niga-demo-favorites",[]).map(String);
const current=read("niga-demo-current-user",null);
const detail=document.getElementById("productDetail"),reviewList=document.getElementById("reviewList");
const toast=message=>{const el=document.getElementById("detailToast");if(!el)return;el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300)};
if(!product){detail.innerHTML='<div class="detail-empty"><span class="detail-empty-icon">⌕</span><h2>محصول پیدا نشد</h2><p>این محصول حذف شده یا آدرس آن معتبر نیست.</p><a class="button button-primary" href="index.html#products">بازگشت به فروشگاه</a></div>';document.getElementById("detailReviews").hidden=true;return}
document.title=product.name+" | فروشگاه نیگا";
const price=Number(product.priceToman)||0,compare=Number(product.compareAtPrice)||0,hasDiscount=compare>price,discountPercent=hasDiscount?Math.round((1-price/compare)*100):0,stockLimited=product.stock!==null&&product.stock!==undefined&&product.stock!=="",stock=stockLimited?Math.max(0,Number(product.stock)||0):null,available=productVariants.length?productVariants.some(v=>v.stock>0&&Number(v.price??price)>0):price>0&&(!stockLimited||stock>0),liked=favorites.includes(id);
const productReviews=reviews.filter(r=>String(r.productId)===id).sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0));
const avg=productReviews.length?productReviews.reduce((sum,r)=>sum+Number(r.rating||0),0)/productReviews.length:0;
const stars=n=>'<span class="review-stars" aria-label="'+number(n)+' از ۵">'+("★".repeat(Math.max(0,Math.min(5,Math.round(Number(n)||0)))))+("☆".repeat(5-Math.max(0,Math.min(5,Math.round(Number(n)||0)))))+'</span>';
detail.innerHTML='<article class="detail-layout"><div class="detail-visual"><span class="detail-image-label">NIGA · ANIME COLLECTION</span>'+(safeImageUrl(product.imageUrl)?'<img loading="eager" fetchpriority="high" decoding="async" referrerpolicy="no-referrer" data-fallback="'+esc(productImageFallback(product))+'" src="'+esc(safeImageUrl(product.imageUrl))+'" alt="'+esc(product.name)+'" onerror="this.onerror=null;this.src=this.dataset.fallback">':'<div class="detail-image-placeholder" role="img" aria-label="تصویر محصول ثبت نشده"><span>تصویر محصول ثبت نشده</span></div>')+'</div><div class="detail-info"><div class="detail-topline"><span class="detail-category">'+esc(product.category||"محصول نیگا")+'</span><span class="detail-availability '+(available?"is-available":"is-unavailable")+'">'+(available?"● آماده سفارش":"● فعلاً قابل سفارش نیست")+'</span></div><h1>'+esc(product.name)+'</h1><div class="detail-rating">'+stars(avg)+'<span>'+ (productReviews.length?number(avg.toFixed(1))+" از ۵ · "+number(productReviews.length)+" دیدگاه":"هنوز امتیازی ثبت نشده")+'</span></div><p class="detail-description">'+esc(product.description||"محصول منتخب فروشگاه نیگا.")+'</p><div class="detail-price-row"><div class="detail-price">'+(price>0?(hasDiscount?'<span class="detail-discount-badge">'+discountPercent+'٪ تخفیف</span><del>'+money(compare)+'</del><strong>'+money(price)+'</strong>':money(price)):"قیمت هنوز ثبت نشده")+'</div><span class="detail-price-caption">قیمت نهایی محصول</span></div><div class="detail-stock"><span class="detail-stock-dot"></span>'+(productVariants.length?"موجودی بر اساس تنوع انتخابی محاسبه می‌شود":(stockLimited?(stock>0?"موجودی: "+number(stock)+" عدد":"ناموجود"):"موجودی بدون محدودیت ثبت شده"))+'</div>'+(productVariants.length?'<section class="detail-variant-picker" id="detailVariantPicker"><h3>انتخاب رنگ، سایز یا مدل</h3><div class="detail-variant-list">'+productVariants.map(v=>'<label class="detail-variant-option"><input type="radio" name="productVariant" value="'+esc(v.id)+'" '+(v.stock>0&&Number(v.price??price)>0?'':'disabled')+'><span><b>'+esc(Object.entries(v.options||{}).map(([k,val])=>({color:"رنگ",size:"سایز",model:"مدل"}[k]||k)+": "+val).join(" · "))+'</b><small>'+money(v.price??price)+' · '+(v.stock>0?"موجودی: "+number(v.stock):"ناموجود")+'</small></span></label>').join("")+'</div></section>':"")+'<div class="detail-actions"><button class="button button-primary" id="detailAdd" '+(!available?"disabled":"")+'>'+(available?"افزودن به سبد خرید":"در حال حاضر قابل سفارش نیست")+'</button><button class="detail-favorite '+(liked?"is-favorite":"")+'" id="detailFavorite">'+(liked?"♥ در علاقه‌مندی‌ها":"♡ افزودن به علاقه‌مندی‌ها")+'</button></div><div class="detail-perks"><span>✓ ثبت آسان سفارش</span><span>✓ پیگیری از حساب کاربری</span><span>✓ پشتیبانی نیگا</span></div></div></article>';
const variantPicker=document.getElementById("detailVariantPicker");
const selectedVariant=()=>productVariants.find(v=>v.id===variantPicker?.querySelector('input[name="productVariant"]:checked')?.value)||null;
const variantAddButton=document.getElementById("detailAdd");
if(variantPicker){
 variantPicker.addEventListener("change",()=>{const v=selectedVariant();if(variantAddButton)variantAddButton.disabled=!v||v.stock<1||Number(v.price??price)<=0;});
 const firstAvailable=productVariants.find(v=>v.stock>0&&Number(v.price??price)>0);
 if(firstAvailable){const input=variantPicker.querySelector('input[value="'+firstAvailable.id+'"]');if(input)input.checked=true}
 if(variantAddButton)variantAddButton.disabled=!firstAvailable;
}
guardSlowImages(detail);
const renderReviews=()=>{
 const list=reviews.slice().sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0));
 const average=list.length?list.reduce((sum,r)=>sum+Number(r.rating||0),0)/list.length:0;
 document.querySelector(".detail-section-heading").innerHTML='<div><span class="section-kicker">تجربه خریداران</span><h2>دیدگاه‌های <em>مشتریان</em></h2><p>نظرها و امتیازهایی که درباره این محصول ثبت شده‌اند.</p></div><div class="detail-review-score">'+stars(average)+'<b>'+ (list.length?number(average.toFixed(1)):"—") +'</b><small>'+number(list.length)+' دیدگاه</small></div>';
 const reviewCards=list.length?'<div class="detail-review-list">'+list.map(r=>'<article class="detail-review"><div class="detail-review-head"><div><b>'+esc(r.name||"مشتری نیگا")+'</b><small>'+((r.createdAt)?new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium"}).format(new Date(Number(r.createdAt))):"")+'</small></div>'+stars(r.rating)+'</div><p>'+esc(r.comment)+'</p></article>').join("")+'</div>':'<div class="detail-empty">هنوز دیدگاهی برای این محصول ثبت نشده؛ اولین نفر باش!</div>';
 const form=current?'<form class="detail-review-form" id="detailReviewForm"><h3>نظر تو درباره این محصول</h3><label>امتیاز شما<select name="rating" required><option value="5">۵ ستاره - عالی</option><option value="4">۴ ستاره - خوب</option><option value="3">۳ ستاره - معمولی</option><option value="2">۲ ستاره - ضعیف</option><option value="1">۱ ستاره - خیلی ضعیف</option></select></label><label>متن دیدگاه<textarea name="comment" rows="4" maxlength="700" required placeholder="تجربه‌ات از این محصول را با بقیه به اشتراک بگذار..."></textarea></label><button class="button button-primary" type="submit">ثبت دیدگاه</button><p class="detail-form-feedback" id="detailReviewFeedback" role="status"></p></form>':'<div class="detail-login-prompt"><span>برای ثبت امتیاز و دیدگاه، ابتدا وارد حساب کاربری شو.</span><a class="button button-primary" href="index.html#products">رفتن به فروشگاه و ورود</a></div>';
 reviewList.innerHTML=reviewCards+form;
 const reviewForm=document.getElementById("detailReviewForm");
 reviewForm?.addEventListener("submit",async e=>{
 e.preventDefault();
 const data=new FormData(reviewForm),comment=String(data.get("comment")||"").trim(),rating=Number(data.get("rating")),feedback=document.getElementById("detailReviewFeedback"),button=reviewForm.querySelector('button[type="submit"]');
 if(comment.length<3||comment.length>700||rating<1||rating>5){feedback.textContent="متن دیدگاه یا امتیاز معتبر نیست.";return}
 if(!window.nigaSupabase||!current?.id){feedback.textContent="برای ثبت دیدگاه ابتدا وارد حساب شو.";return}
 button.disabled=true;feedback.textContent="در حال ثبت دیدگاه...";
 try{
  const {error}=await window.nigaSupabase.from("reviews").insert({product_id:id,user_id:current.id,rating,comment,is_approved:false});
  if(error)throw error;
  feedback.textContent="دیدگاه ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.";
  reviewForm.reset();
 }catch(error){feedback.textContent=error.message||"ثبت دیدگاه انجام نشد."}
 finally{button.disabled=false}
});
};
renderReviews();
document.getElementById("detailAdd")?.addEventListener("click",()=>{
 const cart=read("niga-demo-cart",[]),variant=selectedVariant();
 if(productVariants.length&&!variant){toast("ابتدا یکی از تنوع‌های موجود را انتخاب کن.");return}
 const variantId=variant?.id||null,qtyItem=cart.find(x=>String(x.id)===id&&String(x.variantId||"")===String(variantId||"")),qty=qtyItem?Math.max(1,Number(qtyItem.qty)||1):0;
 const limit=variant?Number(variant.stock):stock;
 if(limit!==null&&limit!==undefined&&qty>=limit){toast("موجودی این تنوع کافی نیست.");return}
 const cartEntry={id,variantId,variantOptions:variant?.options||{},unitPrice:variant?Number(variant.price??price):price,variantStock:variant?.stock??null,qty:qty+1};
 if(qtyItem)qtyItem.qty=qty+1;else cart.push(cartEntry);
 write("niga-demo-cart",cart);toast("محصول با تنوع انتخاب‌شده به سبد خرید اضافه شد.")
});
document.getElementById("detailFavorite")?.addEventListener("click",()=>{let items=read("niga-demo-favorites",[]).map(String);items=items.includes(id)?items.filter(x=>x!==id):[...items,id];write("niga-demo-favorites",items);const btn=document.getElementById("detailFavorite"),on=items.includes(id);btn.classList.toggle("is-favorite",on);btn.textContent=on?"♥ در علاقه‌مندی‌ها":"♡ افزودن به علاقه‌مندی‌ها";toast(on?"به علاقه‌مندی‌ها اضافه شد.":"از علاقه‌مندی‌ها حذف شد.")});
})();