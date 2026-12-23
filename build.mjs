// Build: prerenders one HTML file per route with its own head metadata,
// JSON-LD and a static summary, copies assets, writes sitemap and robots.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { CATALOG, CATEGORIES, COLORS } from './src/data/catalog.mjs';
import * as C from './src/data/content.mjs';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/images.json'), 'utf8'));

const checkedPlates = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/plates.json'), 'utf8'));

const SITE = 'https://hector-atelier.pages.dev';

/* Owner settings exported from the store console. The file is optional: when a
   block is absent the built-in sample numbers stay in place. */
const settingsFile = path.join(ROOT, 'settings.json');
const owner = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : {};
const numOr = (v, fallback) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) ? fallback : Number(v));

function mergeMembers(base, o) {
  if (!o) return base;
  const tiers = base.tiers.map((t) => ({ ...t, points: numOr(o.thresholds?.[t.k], t.points) }));
  return { ...base, tiers, earnPer100: numOr(o.earnPer100, base.earnPer100), redeemValue: numOr(o.redeemValue, base.redeemValue) };
}

function mergeReferral(base, o) {
  if (!o) return base;
  const rewardPoints = numOr(o.rewardPoints, base.rewardPoints);
  const friendDiscount = numOr(o.friendDiscount, base.friendDiscount);
  return {
    ...base, rewardPoints, friendDiscount,
    rewardNote: rewardPoints > 0
      ? {
        en: `${rewardPoints} points to you, and ${friendDiscount}% off the friend\u2019s first order, once the store confirms it.`,
        ar: `${rewardPoints} نقطة لك، وخصم ${friendDiscount}% على أول طلب لصاحبك، بعد ما المتجر يأكده.`,
      }
      : {
        en: `The friend gets ${friendDiscount}% off their first order once the store confirms it. No points are awarded to you for the referral.`,
        ar: `صاحبك بياخد خصم ${friendDiscount}% على أول طلب بعد ما المتجر يأكده. مفيش نقاط بتتضاف لك مقابل الإحالة.`,
      },
  };
}

function imgSet(pid) {
  return {
    a: `/assets/img/p/${pid}-a.webp`,
    b: `/assets/img/p/${pid}-b.webp`,
    c: `/assets/img/p/${pid}-c.webp`,
    sm: `/assets/img/p/${pid}-a-sm.webp`,
  };
}

// Optional second photograph per product (id -> pexels id), used for the
// on-model image when it genuinely shows the same piece. Absent for most.
const secondImages = images.secondBySlug || {};
const activePhotos = new Set(), activeIds = new Set(), activeSlugs = new Set();
for (const p of CATALOG) {
  const image = String(images.bySlug?.[p.slug] ?? '');
  if (!/^\d+$/.test(image) || activePhotos.has(image)) throw new Error(`Missing or reused catalog photograph: ${p.slug} (${image})`);
  if (activeIds.has(p.id) || activeSlugs.has(p.slug)) throw new Error(`Duplicate catalog identity: ${p.slug} (${p.id})`);
  activePhotos.add(image);activeIds.add(p.id);activeSlugs.add(p.slug);
  for (const url of Object.values(imgSet(image))) {
    if (!fs.existsSync(path.join(ROOT,url))) throw new Error(`Missing photograph file: ${url}`);
  }
}
const fullImage = (slug) => {
  const meta = images.fullBySlug?.[slug];
  if (!meta) return null;
  const url = `/assets/img/p/${meta.file}`;
  if (!fs.existsSync(path.join(ROOT,url))) throw new Error(`Missing native product photo: ${url}`);
  return {...meta,url};
};
const products = CATALOG.map((p) => ({
  ...p,
  img: imgSet((images.bySlug || {})[p.slug]),
  fullImage: fullImage(p.slug),
  plates: (checkedPlates[p.slug] || []).map(({ file, ...meta }) => {
    const url = `/assets/img/p/${file}`;
    if (!fs.existsSync(path.join(ROOT, url))) throw new Error(`Missing checked plate: ${url}`);
    return { ...meta, url };
  }),
  img2: secondImages[p.slug] ? imgSet(secondImages[p.slug]) : null,
}));

for (const look of C.LOOKS) {
  if (look.items.length < 2 || new Set(look.items).size !== look.items.length || look.items.some(slug => !activeSlugs.has(slug))) throw new Error(`Invalid lookbook items: ${look.key}`);
  if (look.photo && !fs.existsSync(path.join(ROOT,look.photo))) throw new Error(`Missing lookbook photograph: ${look.key}`);
}

const categories = CATEGORIES.filter((c) => !c.hidden).map((c) => ({ key: c.key, en: c.en, ar: c.ar, tagline: c.tagline }));

const data = {
  products,
  categories,
  collections: C.COLLECTIONS.map(({ key, en, ar, line }) => ({ key, en, ar, line })),
  looks: C.LOOKS,
  journal: C.JOURNAL,
  colors: COLORS,
  shipping: C.SHIPPING,
  governorates: C.GOVERNORATES,
  coupons: C.COUPONS,
  gifts: C.GIFT_VALUES,
  images,
  content: {
    BRAND: C.BRAND, FAQ: C.FAQ, POLICIES: C.POLICIES, ABOUT: C.ABOUT,
    SIZE_GUIDE: C.SIZE_GUIDE, QUIZ: C.QUIZ, MEMBERS: mergeMembers(C.MEMBERS, owner.members), REFERRAL: mergeReferral(C.REFERRAL, owner.referral), DROPS: C.DROPS, JOURNAL: C.JOURNAL,
  },
};

const rawData = JSON.stringify(data);
const safeData = rawData.replaceAll('<','\\u003c');
const bootstrap = fs.readFileSync(path.join(ROOT,'src/app-bootstrap.html'),'utf8');
const jsFolder = path.join(ROOT,'src/app');
const cssFolder = path.join(ROOT,'src/styles');
const releaseHash=createHash('sha256').update(rawData).update(bootstrap).update(fs.readFileSync(new URL(import.meta.url)));
for(const dir of [jsFolder,cssFolder]){
  for(const file of fs.readdirSync(dir).sort())releaseHash.update(file).update(fs.readFileSync(path.join(dir,file)));
}
const release = releaseHash.digest('hex').slice(0,16);

/* --------------------------------------------------------------- assets */
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (src === path.join(ROOT, 'assets/img/p') && /-(?:fab|det|plate[0-9]+)\.webp$/.test(entry.name) && !plateFiles.has(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

const plateFiles = new Set(CATALOG.flatMap(({slug}) => (checkedPlates[slug] || []).map(({file}) => file)));
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));
copyDir(path.join(ROOT, 'public'), DIST);
copyDir(jsFolder, path.join(DIST,'assets/js'));
const releaseFolder=path.join(DIST,'assets/releases',release);
copyDir(jsFolder,releaseFolder);
for(const file of fs.readdirSync(cssFolder))fs.copyFileSync(path.join(cssFolder,file),path.join(releaseFolder,file));
// Keep the last immutable release for existing tabs during an update.
const archive=path.join(ROOT,'.last-release');
if(fs.existsSync(archive))for(const prior of fs.readdirSync(archive))if(prior!==release)copyDir(path.join(archive,prior),path.join(DIST,'assets/releases',prior));
fs.writeFileSync(path.join(DIST,'sw.js'),fs.readFileSync(path.join(ROOT,'public/sw.js'),'utf8').replaceAll('__RELEASE__',release));
fs.mkdirSync(path.join(DIST, 'assets/css'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'src/styles/main.css'), path.join(DIST, 'assets/css/main.css'));
fs.copyFileSync(path.join(ROOT, 'src/styles/fonts.css'), path.join(DIST, 'assets/css/fonts.css'));
fs.copyFileSync(path.join(ROOT, 'src/styles/extras.css'), path.join(DIST, 'assets/css/extras.css'));
fs.copyFileSync(path.join(ROOT, 'src/styles/dark.css'), path.join(DIST, 'assets/css/dark.css'));
fs.mkdirSync(path.join(DIST, 'assets/data'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'assets/data/site.json'), rawData);

/* -------------------------------------------------------------- template */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function template({ path: route, title, description, image = '/assets/img/e/hero.webp', jsonld = [], body = '', noindex = false }) {
  const url = SITE + (route === '/' ? '/' : route);
  return `<!doctype html>
<html lang="ar" dir="rtl" data-release="${release}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="HECTOR ATELIER">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#111111">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="application-name" content="HECTOR ATELIER">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="HECTOR">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/img/icons/icon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/img/icons/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/1.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/img/e/hero.webp" as="image" fetchpriority="high">
<link rel="stylesheet" href="/assets/releases/${release}/main.css">
<link rel="stylesheet" href="/assets/releases/${release}/extras.css">
<link rel="stylesheet" href="/assets/releases/${release}/dark.css">
<style>[hidden]{display:none!important}.static-store{padding:clamp(32px,9vw,130px) 6vw;color:#f4f0e8;background:#111113}.static-store h1{font-size:clamp(30px,7vw,74px);line-height:1.04;margin:0 0 14px}.static-store p{margin:0 0 20px}.static-store a,.boot-recovery a,.boot-recovery button{display:inline-block;padding:10px 14px;border:1px solid #817b70;color:#f4f0e8;text-decoration:none;margin:0 4px 5px}.static-store small{display:block;margin-block-end:12px}.boot-recovery{padding:18px 6vw;background:#1e1c1a;color:#f4f0e8;border-block-start:1px solid #817b70}.boot-recovery p{margin:0 0 12px}</style>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body>
<div id="app">${body}</div>
<aside id="boot-recovery" class="boot-recovery" role="status" hidden><p data-recovery-message></p><button type="button" data-recovery-retry></button><a href="/shop/" data-recovery-shop></a></aside>
<script id="site-data" type="application/json">${safeData}</script>
${bootstrap}
</body>
</html>`;
}

const staticLooks = () => `<section class="static-store" aria-hidden="true"><div class="static-looks">${Array.from({length:6},()=>'<span></span>').join('')}</div></section>`;
const skel = (h1,p,arTitle=null,arCopy=null) => `<section class="static-store"${arTitle?'':' lang="en" dir="ltr"'}><small lang="en" dir="ltr">HECTOR ATELIER</small><h1>${esc(arTitle||h1)}</h1><p>${esc(arCopy||p)}</p><a href="/shop/" lang="ar" dir="rtl">تسوق المجموعة</a><a href="/edit/" lang="ar" dir="rtl">لوك بوك هيكتور</a></section>`;

const staticCards = (list) => `<ul class="static-cards" style="padding:18px 6vw;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr));gap:12px">${list.slice(0,8).map(p=>`<li><a href="/product/${p.slug}/" style="display:block;border:1px solid #494541;padding:10px"><img src="${p.img.sm}" loading="lazy" width="576" height="720" style="display:block;width:100%;height:auto" alt=""><span>${esc(p.name.ar)}</span><br><bdi>${p.price.toLocaleString('en-US')} ج.م</bdi></a></li>`).join('')}</ul>`;

const written = [];
function write(route, html) {
  const dir = route === '/' ? DIST : path.join(DIST, route.replace(/^\//, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  written.push(route);
}

/* ---------------------------------------------------------------- routes */
const orgLd = {
  '@context': 'https://schema.org', '@type': 'Organization', name: 'HECTOR ATELIER',
  url: SITE, slogan: 'BEYOND THE ORDINARY.', logo: `${SITE}/assets/img/favicon.svg`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Port Said',
    addressRegion: 'Port Said Governorate',
    addressCountry: 'EG',
  },
  areaServed: { '@type': 'Country', name: 'Egypt' },
};

write('/', template({
  path: '/', title: 'HECTOR ATELIER — Beyond the Ordinary',
  description: 'HECTOR ATELIER is a premium menswear atelier in Port Said, Egypt: hoodies, jackets, shirts, trousers, sneakers and accessories, with cash on delivery across Egypt and WhatsApp ordering.',
  jsonld: [orgLd, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'HECTOR ATELIER', url: SITE, potentialAction: { '@type': 'SearchAction', target: `${SITE}/search?q={query}`, 'query-input': 'required name=query' } }],
  body: skel('HECTOR ATELIER', 'Beyond the ordinary. A premium menswear atelier for Egypt.', 'HECTOR ATELIER', 'أزياء رجالي من بورسعيد. تسوق المجموعة والدفع عند الاستلام.'),
}));

write('/shop', template({
  path: '/shop', title: 'المجموعة — HECTOR ATELIER',
  description: `Shop all ${products.length} pieces at HECTOR ATELIER: hoodies, sweatshirts, jackets, t-shirts, shirts, pants, sneakers and accessories in EGP.`,
  body: skel('The Collection', `All ${products.length} pieces in the atelier.`, 'المجموعة',`${products.length} قطعة في المتجر`) + staticCards(products),
}));

for (const cat of categories) {
  const count = products.filter((p) => p.cat === cat.key).length;
  write(`/shop/${cat.key}`, template({
    path: `/shop/${cat.key}`, title: `${cat.ar} — HECTOR ATELIER`,
    description: `${count} ${cat.en.toLowerCase()} from HECTOR ATELIER. ${cat.tagline.en} Prices in EGP, cash on delivery across Egypt.`,
    body: skel(cat.en, `${count} pieces. ${cat.tagline.en}`,cat.ar,`${count} قطع في القسم`) + staticCards(products.filter(p=>p.cat===cat.key)),
  }));
  const groupProducts = products.filter(p => p.cat === cat.key);
  const groups = [...new Map(groupProducts.map(p => [p.sub.key,p.sub])).values()];
  for (const g of groups) {
    const n = groupProducts.filter(p => p.sub.key === g.key).length;
    write(`/shop/${cat.key}/${g.key}`,template({
      path:`/shop/${cat.key}/${g.key}`, title:`${g.ar} | ${cat.ar} — HECTOR ATELIER`,
      description:`${n} ${g.en.toLowerCase()} at HECTOR ATELIER. Shop in EGP with cash on delivery across Egypt.`,
      body:skel(g.en,`${n} pieces in ${cat.en}.`,g.ar,`${n} قطع في قسم ${cat.ar}.`)+staticCards(groupProducts.filter(p=>p.sub.key===g.key)),
    }));
  }
}

for (const p of products) {
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: p.name.en, sku: p.sku, description: p.desc.en, brand: { '@type': 'Brand', name: 'HECTOR ATELIER' },
    image: [SITE + p.img.a],
    offers: { '@type': 'Offer', priceCurrency: 'EGP', price: String(p.price), availability: p.status === 'sold-out' ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', url: `${SITE}/product/${p.slug}` },
    material: p.material.en,
  };
  write(`/product/${p.slug}`, template({
    path: `/product/${p.slug}`, title: `${p.name.ar} — HECTOR ATELIER`,
    description: p.desc.en.slice(0, 158), image: p.img.a, jsonld: [ld],
    body: skel(p.name.en, `${p.desc.en} EGP ${p.price}.`,p.name.ar,`${p.desc.ar} ${p.price.toLocaleString('en-US')} ج.م`) + staticCards([p]),
  }));
}

const simple = [
  ['/cart', 'Bag', 'Your HECTOR ATELIER bag.', true, 'سلة الشراء', 'القطع اللي اختارتها، والإجمالي قبل الإرسال.'],
  ['/checkout', 'Checkout', 'Complete your HECTOR ATELIER order and send it on WhatsApp.', true, 'إتمام الطلب', 'أربع خطوات: بياناتك، العنوان، مراجعة، وبعدها التحويل على واتساب.'],
  ['/track', 'Track your order', 'Track a HECTOR ATELIER order with its reference and phone number.', true, 'تتبع طلبك', 'راجع حالة طلبك برقم الطلب ورقم الموبايل.'],
  ['/collections', 'Collections', 'Every HECTOR ATELIER collection: new arrivals, best sellers, essentials, winter, summer and limited edition.', 'المجموعات', 'كل مجموعات هيكتور: وصل حديثًا، الأكثر طلبًا، الأساسيات، شتاء، صيف، وإصدارات محدودة.'],
  ['/new-arrivals', 'New Arrivals', 'The latest HECTOR ATELIER releases.', 'وصل حديثًا', 'آخر اللي وصل الأتيليه.'],
  ['/best-sellers', 'Best Sellers', 'The most requested HECTOR ATELIER pieces.', 'الأكثر طلبًا', 'القطع اللي بتتطلب أكتر.'],
  ['/films', 'The Film Room', 'Five clearly labeled stock video samples for menswear styling, fabric and tailoring.', 'أفلام هيكتور', 'خمسة مقاطع واضحة المصدر للتنسيق والقماش والخياطة.'],
  ['/edit', 'The Hector Edit', 'Nine styled looks from the HECTOR ATELIER collection, shoppable piece by piece.', 'لوك بوك هيكتور', 'تسع إطلالات من مجموعة هيكتور، كل قطعة قابلة للشراء.'],
  ['/journal', 'The Hector Journal', 'Notes on fit, colour and building a wardrobe that lasts.', 'مجلة هيكتور', 'ملاحظات عن المقاس واللون وبناء دولاب بيعيش.'],
  ['/about', 'About', 'HECTOR ATELIER: more than just clothing. A modern approach to menswear.', 'عن هيكتور', 'أكتر من مجرد ملابس. طريقة حديثة في اللبس الرجالي.'],
  ['/contact', 'Contact', 'Talk to the HECTOR ATELIER atelier on WhatsApp.', 'تواصل معنا', 'كلّم الأتيليه على واتساب.'],
  ['/faq', 'FAQ', 'Answers on ordering, delivery, exchanges and sizing at HECTOR ATELIER.', 'أسئلة متكررة', 'إجابات عن الطلب والتوصيل والاستبدال والمقاسات.'],
  ['/shipping', 'Shipping & Delivery', 'Delivery fees and windows across Egypt.', 'الشحن والتوصيل', 'رسوم التوصيل ومدده في مصر.'],
  ['/returns', 'Returns & Exchanges', '14-day size exchange policy.', 'الاستبدال والاسترجاع', 'استبدال المقاس خلال 14 يوم.'],
  ['/guarantee', 'Our promise', 'What HECTOR ATELIER guarantees on every order: the piece you see, the price you pay, real reviews only, 14-day exchange.', 'وعدنا', 'اللي هيكتور بتضمنه في كل طلب: القطعة اللي شوفتها، والسعر اللي دفعته، وتقييمات حقيقية، واستبدال 14 يوم.'],
  ['/size-guide', 'Size Guide', 'Chest, shoulder, waist, inseam and footwear measurements.', 'دليل المقاسات', 'الصدر والكتف والوسط والطول والطول الداخلي ومقاسات الأحذية.'],
  ['/privacy', 'Privacy Policy', 'What this store stores on your device and what leaves it.', 'سياسة الخصوصية', 'إيه اللي بيتخزن على جهازك وإيه اللي بيطلع منه.'],
  ['/terms', 'Terms & Conditions', 'Terms of sale for HECTOR ATELIER.', 'الشروط والأحكام', 'شروط البيع في هيكتور أتيليه.'],
  ['/wishlist', 'Wishlist', 'Pieces you saved.', true, 'قائمة الأمنيات', 'القطع اللي حفظتها.'],
  ['/search', 'Search', 'Search the HECTOR ATELIER catalogue.', true, 'بحث', 'ابحث في كتالوج هيكتور.'],
  ['/quiz', 'Find your style', 'Six questions that build a wardrobe from your answers.', 'اعرف ستايلك', 'ست أسئلة بتكوّن دولاب من إجاباتك.'],
  ['/members', 'HECTOR Members Club', 'Points, tiers and early access for members.', 'نادي أعضاء هيكتور', 'نقاط ومستويات ووصول مبكر للأعضاء.'],
  ['/referral', 'Share the HECTOR experience', 'Refer a friend with your code and track the reward.', 'شارك تجربة هيكتور', 'رشّح صاحبك بكودك وتابع المكافأة.'],
  ['/notifications', 'Notification centre', 'Choose which updates reach you and see your saved requests.', true, 'مركز التنبيهات', 'اختار اللي يوصلك وشوف طلباتك المحفوظة.'],
  ['/drops', 'Exclusive Drops', 'Scheduled HECTOR ATELIER releases.', 'إصدارات محدودة', 'إصدارات هيكتور بمواعيد مجدولة.'],
  ['/gift', 'Gift', 'Gift cards and gift wrapping.', 'هدايا', 'بطاقات هدايا وتغليف.'],
  ['/bundle', 'Build your outfit', 'Compose an outfit from four slots and see the total build.', 'كوّن إطلالتك', 'أربع خانات وشوف الإجمالي بيتكوّن.'],
  ['/account', 'Account', 'Your details, orders and preferences on this device.', true, 'حسابك', 'بياناتك وطلباتك وتفضيلاتك على الجهاز ده.'],
];

for (const row of simple) {
  const [route, title, description] = row;
  const hasFlag = row[3] === true || row[3] === false;
  const noindex = hasFlag ? row[3] : false;
  const arTitle = hasFlag ? row[4] : row[3];
  const arCopy = hasFlag ? row[5] : row[4];
  write(route, template({
    path: route, title: `${arTitle || title} — HECTOR ATELIER`, description, noindex: !!noindex,
    body: skel(title, description, arTitle, arCopy) + (route === '/edit' ? staticLooks() : ''),
  }));
}

for (const c of C.COLLECTIONS) {
  write(`/collections/${c.key}`, template({
    path: `/collections/${c.key}`, title: `${c.ar} — HECTOR ATELIER`, description: c.line.ar,
    body: skel(c.en, c.line.en, c.ar, c.line.ar),
  }));
}

for (const a of C.JOURNAL) {
  write(`/journal/${a.key}`, template({
    path: `/journal/${a.key}`, title: `${a.ar} — مجلة هيكتور`, description: a.dek.ar,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: a.en, datePublished: a.date, author: { '@type': 'Organization', name: 'HECTOR ATELIER' } }],
    body: skel(a.en, a.dek.en, a.ar, a.dek.ar),
  }));
}

/* 404 + sitemap + robots */
const notFound = template({ path: '/404', title: 'الصفحة مش موجودة — HECTOR ATELIER', description: 'This page has left the atelier.', noindex: true, body: skel('404', 'This page has left the atelier.') });
fs.writeFileSync(path.join(DIST, '404.html'), notFound);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.map((r) => `  <url><loc>${SITE}${r === '/' ? '/' : r}</loc><changefreq>weekly</changefreq><priority>${r === '/' ? '1.0' : r.startsWith('/product') ? '0.8' : '0.6'}</priority></url>`).join('\n')}
</urlset>`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

write('/shop/tshirts', `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>HECTOR ATELIER</title><link rel="canonical" href="/shop/shirts"><meta http-equiv="refresh" content="0; url=/shop/shirts"><script>location.replace('/shop/shirts')</script></head><body></body></html>`);

console.log(`built ${written.length} routes, ${products.length} products`);
