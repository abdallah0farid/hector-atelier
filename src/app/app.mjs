// HECTOR ATELIER — app shell: data load, router, chrome, cart drawer, search.
import * as S from './store.mjs';
import { header, footer, cartDrawer, pageWatermark, icon, monogram, productCard, t, L, pName } from './components.mjs';
import * as THREEUI from './three.mjs';
import * as Core from './pages-core.mjs';
import * as More from './pages-more.mjs';
import { filmPage, bindFilms } from './films.mjs';
import { handlers } from './handlers.mjs';
import { initInstall, updateInstallRoute } from './pwa.mjs';

const app = document.getElementById('app');

/* Arabic is the site's default language, so a page whose own title is written in
   English still needs an Arabic tab title and share preview while the visitor
   reads the site in Arabic. Pages whose titles already come from Arabic data
   (products, categories, journal pieces, collections) are not listed here. */
const AR_TITLES = {
  '/shop': 'المجموعة',
  '/collections': 'المجموعات',
  '/new-arrivals': 'وصل حديثًا',
  '/best-sellers': 'الأكثر مبيعًا',
  '/edit': 'لوك بوك هيكتور',
  '/films': 'أفلام هيكتور',
  '/journal': 'مجلة هيكتور',
  '/about': 'من نحن',
  '/contact': 'كلّم الأتيليه',
  '/faq': 'الأسئلة الشائعة',
  '/size-guide': 'دليل المقاسات',
  '/guarantee': 'وعدنا',
  '/cart': 'السلة',
  '/checkout': 'إتمام الطلب',
  '/track': 'تابع طلبك',
  '/account': 'حسابك',
  '/wishlist': 'المفضلة',
  '/search': 'البحث',
  '/quiz': 'اعرف ستايلك',
  '/members': 'نادي الأعضاء',
  '/referral': 'رشّح صاحبك',
  '/notifications': 'مركز التنبيهات',
  '/drops': 'إصدارات مجدولة',
  '/gift': 'بطاقات الهدايا',
  '/bundle': 'كوّن إطلالتك',
};

function pageTitle(page, path) {
  if (S.state.lang === 'ar' && AR_TITLES[path]) return `${AR_TITLES[path]} — HECTOR ATELIER`;
  if (S.state.lang === 'ar' && path === '/404') return 'الصفحة مش موجودة — HECTOR ATELIER';
  return page.title || 'HECTOR ATELIER';
}

app.setAttribute('tabindex', '-1');
let ctx = null;
let currentPage = null;
let heroScene = null;
let coinScene = null;

/* ------------------------------------------------------------------ boot */
export async function boot() {
  const initial=document.querySelector('#site-data');
  let data;
  if(initial) data=JSON.parse(initial.textContent);
  else {
    let failure;
    for(let i=0;i<2;i++){
      try {
        const res=await fetch('/assets/data/site.json'+(i?`?retry=${Date.now()}`:''),{cache:'no-store',signal:AbortSignal.timeout(10000)});
        if(!res.ok)throw Error(`Catalogue HTTP ${res.status}`);
        data=await res.json();break;
      }catch(e){failure=e;}
    }
    if(!data)throw failure;
  }
  if(!Array.isArray(data.products)||!Array.isArray(data.categories)) throw new TypeError('Invalid catalogue data');
  ctx = buildContext(data);
  const urlLang = new URLSearchParams(location.search).get('lang');
  if (urlLang === 'ar' || urlLang === 'en') S.state.lang = urlLang;
  if(S.state.coupon){S.state.coupon=ctx.coupons.find(c=>c.code===S.state.coupon.code)||null; S.emit('persist');}
  const removedCartLines = S.reconcileCart(ctx.byId);
  applyLang();
  document.body.insertAdjacentHTML('beforeend', cartDrawer());
  document.body.insertAdjacentHTML('beforeend', pageWatermark());
  document.body.insertAdjacentHTML('afterbegin', header());
  document.body.insertAdjacentHTML('beforeend', footer(ctx.categories));
  bindChrome();
  initInstall();
  if(removedCartLines) toast(L({en:'Some saved pieces are no longer available and were removed from your bag.',ar:'في قطع محفوظة مبقتش متاحة واتشالت من الشنطة.'}));
  updateCounts();
  router();
  window.addEventListener('popstate', router);
  window.addEventListener('pagehide', () => S.flush());
  document.addEventListener('click', onLinkClick);
  preloader();
}

function buildContext(data) {
  const products = data.products;
  const byId = {};
  const bySlug = {};
  products.forEach((p) => { byId[p.id] = p; bySlug[p.slug] = p; });
  const giftCards = (Array.isArray(data.gifts)?data.gifts:[300,600,1200,2500]).map((v) => ({
    id: `gift-${v}`, slug: `gift-card-${v}`, cat: 'gift', gift: true,
    name: { en: `Gift card — EGP ${v.toLocaleString('en-US')}`, ar: `بطاقة هدايا — ${v.toLocaleString('en-US')} ج.م` },
    type: { en: 'Gift card', ar: 'بطاقة هدايا' }, price: v, compareAt: 0, fit: { en: 'One size', ar: 'مقاس واحد' },
    colors: [{ key: 'beige', hex: '#C8BBA8', name: { en: 'Beige', ar: 'بيج' } }],
    sizes: [{ label: 'Gift card', stock: 99 }], status: 'in-stock', tags: [], collections: [],
    desc: { en: 'Delivered as a code on WhatsApp once the store confirms the purchase.', ar: 'بيتبعت كود على واتساب بعد تأكيد الشراء.' },
    material: { en: 'Digital', ar: 'رقمي' }, care: { en: '—', ar: '—' }, sku: `GC-${v}`,
    img: { a: '/assets/img/e/gift.webp', b: '/assets/img/e/gift.webp', c: '/assets/img/e/gift.webp', sm: '/assets/img/e/gift.webp' },
  }));
  giftCards.forEach((g) => { byId[g.id] = g; bySlug[g.slug] = g; });
  return {
    products, byId, bySlug, giftCards,
    categories: data.categories, collections: data.collections.map((c) => ({ ...c, rule: (p) => (c.key === 'hector-edit' ? true : p.collections.includes(c.key)) })),
    looks: data.looks, journal: data.journal, images: data.images,
    content: data.content, COLORS: data.colors, SHIPPING: data.shipping, GOVERNORATES: data.governorates,
    coupons: data.coupons,
  };
}

/* -------------------------------------------------------------- language */
function applyLang() {
  const lang = S.state.lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  const label = document.querySelector('#lang-toggle');
  if (label) label.textContent = lang === 'ar' ? 'EN' : 'ع';
}

/* ---------------------------------------------------------------- router */
const ROUTES = [
  [/^\/$/, () => Core.homePage(ctx)],
  [/^\/shop$/, () => Core.shopPage(ctx, { category: 'all' })],
  [/^\/shop\/([a-z-]+)(?:\/([a-z-]+))?$/, (m) => Core.shopPage(ctx, { category: m[1], subsection: m[2] })],
  [/^\/product\/([a-z0-9-]+)$/, (m) => Core.productPage(ctx, { slug: m[1] })],
  [/^\/cart$/, () => Core.cartPage(ctx)],
  [/^\/checkout$/, () => Core.checkoutPage(ctx)],
  [/^\/track$/, () => Core.trackPage(ctx)],
  [/^\/collections$/, () => More.collectionPage(ctx, { key: 'essentials' })],
  [/^\/collections\/([a-z-]+)$/, (m) => More.collectionPage(ctx, { key: m[1] })],
  [/^\/new-arrivals$/, () => More.newArrivalsPage(ctx)],
  [/^\/best-sellers$/, () => More.bestSellersPage(ctx)],
  [/^\/edit$/, () => More.editPage(ctx)],
  [/^\/films$/, filmPage],
  [/^\/journal$/, () => More.journalPage(ctx)],
  [/^\/journal\/([a-z0-9-]+)$/, (m) => More.articlePage(ctx, { key: m[1] })],
  [/^\/about$/, () => More.aboutPage(ctx)],
  [/^\/contact$/, () => More.contactPage(ctx)],
  [/^\/faq$/, () => More.faqPage(ctx)],
  [/^\/shipping$/, () => More.policyPage(ctx, { key: 'shipping' })],
  [/^\/returns$/, () => More.policyPage(ctx, { key: 'returns' })],
  [/^\/privacy$/, () => More.policyPage(ctx, { key: 'privacy' })],
  [/^\/terms$/, () => More.policyPage(ctx, { key: 'terms' })],
  [/^\/size-guide$/, () => More.sizeGuidePage(ctx)],
  [/^\/wishlist$/, () => More.wishlistPage(ctx)],
  [/^\/search$/, () => More.searchPage(ctx)],
  [/^\/quiz$/, () => More.quizPage(ctx)],
  [/^\/members$/, () => More.membersPage(ctx)],
  [/^\/referral$/, () => More.referralPage(ctx)],
  [/^\/notifications$/, () => More.notificationsPage(ctx)],
  [/^\/drops$/, () => More.dropsPage(ctx)],
  [/^\/gift$/, () => More.giftPage(ctx)],
  [/^\/bundle$/, () => More.bundlePage(ctx)],
  [/^\/account$/, () => More.accountPage(ctx)],
  [/^\/guarantee$/, () => Core.guaranteePage(ctx)],
];

function match(path) {
  for (const [re, fn] of ROUTES) {
    const m = path.match(re);
    if (m) return fn(m) || More.notFoundPage();
  }
  return More.notFoundPage();
}

function router() {
  if (!ctx) return;
  const path = location.pathname.replace(/\/$/, '') || '/';
  updateInstallRoute();
  if (heroScene) { heroScene.destroy(); heroScene = null; }
  if (coinScene) { coinScene.destroy(); coinScene = null; }

  const page = match(path);
  document.body.classList.toggle('page-product', /^\/product\//.test(path));
  currentPage = page;
  document.title = pageTitle(page, path);
  const desc = document.querySelector('meta[name="description"]');
  if (desc && page.description) desc.setAttribute('content', page.description);

  app.innerHTML = page.html;
  app.classList.add('is-entering');
  requestAnimationFrame(() => app.classList.remove('is-entering'));

  document.querySelectorAll('[data-nav]').forEach((a) => {
    const href = a.dataset.nav;
    const on = href === '/' ? path === '/' : path.startsWith(href);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-bar]').forEach((a) => {
    const on = a.dataset.bar === '/' ? path === '/' : path.startsWith(a.dataset.bar);
    a.classList.toggle('is-on', on);
  });

  const helpers = {
    toast, openCart, closeCart, rerender: router, persist: () => S.emit('persist'),
    reveal: revealUnderHeader,
    enableTilt: THREEUI.enableTilt, enableReveals: THREEUI.enableReveals, enableRailDrag: THREEUI.enableRailDrag,
    mountProductViewer: THREEUI.mountProductViewer, mountPdp3d: THREEUI.mountPdp3d, countUp: THREEUI.countUp, mountZoom: THREEUI.mountZoom,
    mountHeroScene: (canvas) => { if (canvas) THREEUI.mountHeroScene(canvas).then((s) => { heroScene = s; }).catch(() => {}); },
    mountCoin: (canvas) => { if (canvas) THREEUI.mountMonogramCoin(canvas).then((s) => { coinScene = s; }).catch(() => {}); },
    ...handlers(ctx, {
      toast, openCart, closeCart, rerender: router, reveal: revealUnderHeader,
      enableTilt: THREEUI.enableTilt, enableReveals: THREEUI.enableReveals,
      mountPdp3d: THREEUI.mountPdp3d, mountProductViewer: THREEUI.mountProductViewer, mountZoom: THREEUI.mountZoom,
    }),
  };
  try { page.mount?.(app, helpers); bindFilms(app); } catch (err) { console.error(err); }
  associateFields(app);
  const anchor = location.hash.slice(1);
  if (anchor && document.getElementById(anchor)) document.getElementById(anchor).scrollIntoView({block:'start',behavior:'instant'});
  else window.scrollTo({ top: 0, behavior: 'instant' });
  document.getElementById('site-header')?.classList.toggle('is-solid', !document.querySelector('.hero'));
  closeMobileMenu();
  closeSearch();
}

/* Give every visible form control a programmatic label. The markup keeps the
   label above the field for design, so the pairing is done here once instead of
   repeating ids through every template. */
function associateFields(root) {
  let n = 0;
  root.querySelectorAll('.field').forEach((field) => {
    const label = field.querySelector('label');
    const control = field.querySelector('input:not([type=hidden]), select, textarea');
    if (!label || !control) return;
    if (control.getAttribute('aria-label') || control.getAttribute('aria-labelledby')) return;
    if (!control.id) control.id = `fld-${(n += 1)}`;
    label.setAttribute('for', control.id);
  });
}

function onLinkClick(e) {
  const a = e.target.closest('a');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel') || href.startsWith('#')) return;
  if (a.target === '_blank') return;
  e.preventDefault();
  navigate(href);
}

export function navigate(href) {
  S.flush();
  // Any overlay left open would sit on top of the page we are going to and keep
  // body scroll locked, so close them before the new page renders.
  closeCart();
  closeMobileMenu();
  closeSearch();
  document.body.style.overflow = '';
  if (href === location.pathname) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  history.pushState({}, '', href);
  router();
}

/* Bring a freshly revealed block to its own top, clear of the sticky header.
   Used whenever a step replaces another one on the same page. */
export function revealUnderHeader(target, { focus = false } = {}) {
  if (!target) return;
  const header = document.getElementById('site-header');
  const offset = (header ? header.getBoundingClientRect().height : 0) + 12;
  const y = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
  if (focus) {
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
}

/* ----------------------------------------------------------------- chrome */
function bindChrome() {
  const headerEl = document.getElementById('site-header');
  const mega = document.getElementById('mega');
  let megaTimer;

  const onScroll = () => {
    const y = window.scrollY;
    headerEl.classList.toggle('is-solid', y > 40 || !document.querySelector('.hero'));
    document.getElementById('to-top')?.classList.toggle('is-on', y > 900);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  setTimeout(onScroll, 60);

  document.querySelectorAll('[data-nav="Shop"], .header__nav a[href="/shop"]').forEach((a) => {
    a.addEventListener('mouseenter', () => { clearTimeout(megaTimer); mega.classList.add('is-open'); });
    a.addEventListener('mouseleave', () => { megaTimer = setTimeout(() => mega.classList.remove('is-open'), 180); });
  });
  mega.addEventListener('mouseenter', () => clearTimeout(megaTimer));
  mega.addEventListener('mouseleave', () => mega.classList.remove('is-open'));

  document.getElementById('burger').addEventListener('click', () => document.getElementById('mobile-menu').classList.add('is-open'));
  document.getElementById('close-mobile').addEventListener('click', closeMobileMenu);
  document.getElementById('lang-toggle').addEventListener('click', () => {
    S.setLang(S.state.lang === 'ar' ? 'en' : 'ar');
    applyLang();
    document.body.innerHTML = '';
    location.reload();
  });
  document.getElementById('open-cart').addEventListener('click', openCart);
  document.getElementById('close-cart').addEventListener('click', closeCart);
  document.getElementById('overlay').addEventListener('click', closeCart);
  document.getElementById('open-search').addEventListener('click', openSearch);
  document.getElementById('close-search').addEventListener('click', closeSearch);
  document.getElementById('to-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const input = document.getElementById('search-input');
  input.addEventListener('input', (e) => liveSearch(e.target.value));
  document.getElementById('search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    S.addSearch(q);
    closeSearch();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeCart(); closeSearch(); closeMobileMenu(); }
  });

  document.addEventListener('click', (e) => {
    const reset = e.target.closest('[data-reset]');
    if (reset) { e.preventDefault(); if (confirm('Clear all data this site stored on this device?')) { S.resetAll(); location.href = '/'; } }
    const wl = e.target.closest('[data-wish]');
    if (wl) {
      e.preventDefault();
      const id = wl.dataset.wish;
      const on = S.toggleWish(id);
      wl.classList.toggle('is-on', on);
      wl.setAttribute('aria-pressed', String(on));
      toast(t(on ? 'Saved to wishlist' : 'Removed from wishlist'));
      updateCounts();
      return;
    }
    const quick = e.target.closest('[data-quickadd]');
    if (quick) {
      const p = ctx.byId[quick.dataset.quickadd];
      const size = (p.sizes.find((s) => s.stock > 0) || p.sizes[0]).label;
      S.addToCart(p, { size });
      toast(t('Added to bag'));
      openCart();
      return;
    }
    const qv = e.target.closest('[data-quickview]');
    if (qv) { e.preventDefault(); quickView(ctx.byId[qv.dataset.quickview]); return; }
    const nl = e.target.closest('[data-newsletter]');
    if (nl) {
      e.preventDefault();
      const email = nl.querySelector('input').value;
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) { toast(t('Enter a valid email')); return; }
      toast(t('Thanks — you are on the list'));
      nl.reset();
    }
  });

  S.subscribe((type, detail) => {
    updateCounts();
    if (type === 'cart-add') { renderDrawer(); openCart(); }
    if (type === 'cart-update' || type === 'cart-remove' || type === 'cart-clear') renderDrawer();
    if (type === 'cart-silent') renderDrawer();
    if (type === 'coupon-ok') toast(t('Coupon applied'));
    if (type === 'coupon-fail') toast(t('Invalid coupon code'));
  });
  renderDrawer();
}

function closeMobileMenu() { document.getElementById('mobile-menu')?.classList.remove('is-open'); }

function openSearch() {
  document.getElementById('search-overlay').classList.add('is-open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('search-input').focus(), 120);
  renderSuggest();
}
function closeSearch() {
  document.getElementById('search-overlay')?.classList.remove('is-open');
  if (!document.getElementById('cart-drawer')?.classList.contains('is-open')) document.body.style.overflow = '';
}

function openCart() {
  document.getElementById('cart-drawer').classList.add('is-open');
  document.getElementById('cart-drawer').setAttribute('aria-hidden', 'false');
  document.getElementById('overlay').classList.add('is-open');
  document.body.style.overflow = 'hidden';
  renderDrawer();
}
function closeCart() {
  document.getElementById('cart-drawer')?.classList.remove('is-open');
  document.getElementById('cart-drawer')?.setAttribute('aria-hidden', 'true');
  document.getElementById('overlay')?.classList.remove('is-open');
  document.body.style.overflow = '';
}

export function toast(msg) {
  const box = document.getElementById('toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `${icon('check')}<span>${msg}</span>`;
  box.appendChild(el);
  setTimeout(() => { el.classList.add('is-out'); setTimeout(() => el.remove(), 400); }, 2600);
}

function updateCounts() {
  const c = S.cartCount();
  document.querySelectorAll('[data-cart-count]').forEach((el) => { el.textContent = c; el.hidden = c === 0; });
  const w = S.state.wishlist.length;
  document.querySelectorAll('[data-wish-count]').forEach((el) => { el.textContent = w; el.hidden = w === 0; });
  const dc = document.querySelector('[data-drawer-count]');
  if (dc) dc.textContent = c ? `(${c})` : '';
}

/* ---------------------------------------------------------- cart drawer */
function renderDrawer() {
  const body = document.getElementById('drawer-body');
  const foot = document.getElementById('drawer-foot');
  if (!body) return;
  const sum = S.totals(ctx.byId, { zone: ctx.SHIPPING.zones.portsaid, freeOver: ctx.SHIPPING.freeOver });
  if (!sum.lines.length) {
    body.innerHTML = `<div style="padding:40px 0;text-align:center">
      ${monogram(52)}
      <h3 style="margin:18px 0 8px;font-size:20px">${t('Your bag is empty')}</h3>
      <p class="small">${L({ en: 'Add a piece and it will appear here.', ar: 'ضيف قطعة وهتظهر هنا.' })}</p>
    </div>`;
    foot.innerHTML = `<a class="btn btn--block" href="/shop">${t('Continue shopping')}</a>`;
    return;
  }
  body.innerHTML = sum.lines.map((l) => `<div class="cart-line">
    <a class="cart-line__img wm" href="/product/${l.product.slug}"><img src="${l.product.img.sm}" alt=""></a>
    <div>
      <a class="cart-line__name" href="/product/${l.product.slug}">${pName(l.product)}</a>
      <div class="cart-line__meta">${L(l.colorObj.name)} · ${l.size}</div>
      <div class="cart-line__ops">
        <div class="qty">
          <button data-dq="-1" data-key="${l.key}" aria-label="minus">${icon('minus')}</button>
          <input value="${l.qty}" data-dqi="${l.key}" aria-label="${t('Quantity')}">
          <button data-dq="1" data-key="${l.key}" aria-label="plus">${icon('plus')}</button>
        </div>
        <button class="cart-line__rm" data-dr="${l.key}">${t('Remove')}</button>
      </div>
    </div>
    <div class="cart-line__price">${S.money(l.lineTotal)}</div>
  </div>`).join('');
  const remaining = Math.max(0, ctx.SHIPPING.freeOver - sum.subtotal);
  foot.innerHTML = `
    <div class="ship-progress">
      <div class="ship-progress__bar"><i style="width:${Math.min(100, (sum.subtotal / ctx.SHIPPING.freeOver) * 100)}%"></i></div>
      <p>${remaining > 0 ? `${L({ en: 'Add', ar: 'ضيف' })} ${S.money(remaining)} ${L({ en: 'for free delivery', ar: 'عشان التوصيل يبقى مجاني' })}` : L({ en: 'Free delivery applied', ar: 'التوصيل مجاني' })}</p>
    </div>
    <div class="totals">
      <div><span>${t('Subtotal')}</span><span>${S.money(sum.subtotal)}</span></div>
      ${sum.discount ? `<div><span>${t('Discount')}</span><span>−${S.money(sum.discount)}</span></div>` : ''}
      <div class="grand"><span>${t('Total')}</span><span>${S.money(sum.total)}</span></div>
    </div>
    <a class="btn btn--block" href="/checkout">${t('Checkout')}</a>
    <a class="btn btn--ghost btn--block" href="/cart" style="margin-top:8px">${t('View bag')}</a>`;
  body.querySelectorAll('[data-dq]').forEach((b) => b.addEventListener('click', () => {
    const line = S.state.cart.find((x) => x.key === b.dataset.key);
    S.setQty(b.dataset.key, line.qty + Number(b.dataset.dq));
  }));
  body.querySelectorAll('[data-dr]').forEach((b) => b.addEventListener('click', () => { S.removeLine(b.dataset.dr); toast(t('Removed from bag')); }));
  body.querySelectorAll('[data-dqi]').forEach((i) => i.addEventListener('change', () => S.setQty(i.dataset.dqi, Number(i.value) || 1)));
}

/* ------------------------------------------------------------ quick view */
function quickView(p) {
  if (!p) return;
  const sizes = p.sizes.map((s) => `<button class="size-btn" data-qv-size="${s.label}" ${s.stock === 0 ? 'disabled' : ''}>${s.label}</button>`).join('');
  const modal = document.createElement('div');
  modal.className = 'qv';
  modal.innerHTML = `<div class="qv__panel">
    <button class="icon-btn qv__close" aria-label="${t('Close')}">${icon('close')}</button>
    <div class="qv__media wm"><img src="${p.img.a}" alt="${L(p.name)}"></div>
    <div class="qv__body">
      <div class="eyebrow">${L(p.type)}</div>
      <h3 style="margin:8px 0 6px">${pName(p)}</h3>
      <div class="pdp__price">${S.money(p.price)}</div>
      <p class="small" style="margin:14px 0">${L(p.desc)}</p>
      <div class="label" style="margin-bottom:8px">${t('Size')}</div>
      <div class="sizes" data-qv-sizes>${sizes}</div>
      <button class="btn btn--block" style="margin-top:18px" data-qv-add>${t('Add to bag')}</button>
      <a class="link-arrow" style="margin-top:16px" href="/product/${p.slug}">${t('Product details')} ${icon('arrow')}</a>
    </div>
  </div>`;
  document.body.appendChild(modal);
  requestAnimationFrame(() => modal.classList.add('is-open'));
  const close = () => { modal.classList.remove('is-open'); setTimeout(() => modal.remove(), 300); };
  modal.querySelector('.qv__close').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  let chosen = null;
  modal.querySelectorAll('[data-qv-size]').forEach((b) => b.addEventListener('click', () => {
    modal.querySelectorAll('[data-qv-size]').forEach((x) => x.classList.remove('is-on'));
    b.classList.add('is-on'); chosen = b.dataset.qvSize;
  }));
  modal.querySelector('[data-qv-add]').addEventListener('click', () => {
    if (!chosen) { toast(t('Please select a size')); return; }
    S.addToCart(p, { size: chosen });
    close();
  });
}

/* ------------------------------------------------------------ live search */
function searchAll(q) {
  const s = q.trim().toLowerCase();
  if (s.length < 2) return [];
  return ctx.products.filter((p) => {
    const hay = `${p.name.en} ${p.name.ar} ${p.type.en} ${p.type.ar} ${p.cat} ${p.colors.map((c) => c.key).join(' ')} ${p.tags.join(' ')}`.toLowerCase();
    return hay.includes(s) || s.split(/\s+/).every((w) => hay.includes(w));
  }).slice(0, 8);
}

function liveSearch(q) {
  const box = document.getElementById('search-results');
  if (!box) return;
  const hits = searchAll(q);
  if (!q.trim()) { box.innerHTML = ''; renderSuggest(); return; }
  box.innerHTML = hits.length
    ? hits.map((p) => `<a href="/product/${p.slug}">
        <img src="${p.img.sm}" alt="">
        <span><span class="sr-name">${pName(p)}</span><br><span class="small">${L(p.type)}</span></span>
        <span class="sr-price">${S.money(p.price)}</span>
      </a>`).join('')
    : `<p class="small">${t('No results')} — ${t('Try a different word, or browse the categories below.')}</p>`;
}

function renderSuggest() {
  const box = document.getElementById('search-suggest');
  if (!box) return;
  const recent = S.state.searches;
  const popular = ['Hoodie', 'Oversized', 'Linen', 'Sneakers', 'Black'];
  box.innerHTML = `
    ${recent.length ? `<div class="label" style="margin-bottom:10px">${t('Recent searches')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px">${recent.map((r) => `<a class="badge" style="padding:8px 12px;border:1px solid var(--line)" href="/search?q=${encodeURIComponent(r)}">${r}</a>`).join('')}</div>` : ''}
    <div class="label" style="margin-bottom:10px">${t('Popular searches')}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${popular.map((r) => `<a class="badge" style="padding:8px 12px;border:1px solid var(--line)" href="/search?q=${encodeURIComponent(r)}">${t(r)}</a>`).join('')}</div>
    <div class="label" style="margin:24px 0 10px">${t('Category')}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${ctx.categories.map((c) => `<a class="badge" style="padding:8px 12px;border:1px solid var(--line)" href="/shop/${c.key}">${L(c)}</a>`).join('')}</div>`;
}

/* ------------------------------------------------------------- preloader */
function preloader() {
  let seen=false; try{seen=sessionStorage.getItem('ha.loader');}catch{}
  const el = document.createElement('div');
  el.className = 'preloader';
  el.innerHTML = `<div class="preloader__inner">
    ${monogram(120, 'preloader__mono')}
    <div class="preloader__name">HECTOR ATELIER</div>
    <div class="preloader__slogan">BEYOND THE ORDINARY</div>
    <div class="preloader__bar"><span></span></div>
  </div>`;
  document.body.appendChild(el);
  const done = () => {
    el.classList.add('is-done');
    try{sessionStorage.setItem('ha.loader', '1');}catch{}
    setTimeout(() => el.remove(), 900);
  };
  if (seen) { el.remove(); return; }
  setTimeout(done, 950);
}

/* expose for handlers */
window.HA = { ctx: () => ctx, navigate, toast, openCart, closeCart };

// Compatibility for HTML cached before the versioned loader was introduced.
if (!document.documentElement.dataset.release) boot().catch(err=>{
  console.error('[HECTOR bootstrap]',String(err));
  const u=new URL(location.href);
  if(!u.searchParams.has('_ha_retry') && navigator.onLine){u.searchParams.set('_ha_retry',String(Date.now()));location.replace(u);}
});
