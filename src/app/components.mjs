// Shared UI: icons, brand marks, header, footer, product cards, drawer, toasts.
import { state, money, cartCount, toggleWish } from './store.mjs';
import { makeT } from './i18n.mjs';

export const t = (en) => makeT(state.lang)(en);
export const isAr = () => state.lang === 'ar';
export const L = (obj) => (obj && (obj[state.lang] ?? obj.en)) || '';
export const moneyFmt = (n) => money(n);

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4.3-4.3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.7a4.1 4.1 0 0 1 7.5 2.9C19.5 15.4 12 20 12 20Z"/>',
  bag: '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  menu: '<path d="M3 7h18M3 12h18M3 17h18"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  arrowBack: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  truck: '<path d="M2 7h11v9H2zM13 10h5l3 3v3h-8z"/><circle cx="6" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
  shield: '<path d="M12 3l7 3v6c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V6l7-3Z"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 5v6h-6"/>',
  whatsapp: '<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z"/><path d="M8.8 8.4c.3-.7.7-.6 1-.6h.6c.2 0 .5 0 .7.5l.7 1.6c.1.3 0 .5-.1.7l-.5.6c-.2.2-.2.4-.1.6.4.8 1.6 2 2.4 2.3.2.1.4.1.6-.1l.6-.6c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.6 0 .8-.6 1.6-1.3 1.8-.7.2-2.4 0-4.2-1.6-1.8-1.6-2.6-3.4-2.6-4.2 0-.4.1-.8.2-1.1Z"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".8" fill="currentColor" stroke="none"/>',
  facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8Z"/>',
  tiktok: '<path d="M14 4v9.5a3 3 0 1 1-3-3"/><path d="M14 4c.4 2.4 2 4 4.5 4.2"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4M11 8.5v5M8.5 11h5"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  star: '<path d="m12 3.5 2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.9l6-.8L12 3.5Z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pin: '<path d="M12 21s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10Z"/><circle cx="12" cy="11" r="2.2"/>',
  sparkle: '<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  gift: '<rect x="4" y="9" width="16" height="11"/><path d="M4 13h16M12 9v11M8.5 9a2.5 2.5 0 1 1 3.5-3.5L12 9l0-.1a2.5 2.5 0 1 1 3.5 3.6"/>',
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2Z"/><path d="M10 21h4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  ruler: '<rect x="2.5" y="8" width="19" height="8" rx="1"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/>',
};

export function icon(name, cls = '') {
  const path = ICONS[name] || '';
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

// The HECTOR monogram: an H cut inside a fine ring, with tapered serifs.
export function monogram(size = 40, cls = '') {
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="30.4" stroke="currentColor" stroke-width="1.1" opacity=".7"/>
    <circle cx="32" cy="32" r="26.6" stroke="currentColor" stroke-width=".5" opacity=".38"/>
    <path d="M22 17.5v29M42 17.5v29" stroke="currentColor" stroke-width="3.1" stroke-linecap="butt"/>
    <path d="M19 17.5h6M39 17.5h6M19 46.5h6M39 46.5h6" stroke="currentColor" stroke-width="1.1"/>
    <path d="M22 32h20" stroke="currentColor" stroke-width="2.4"/>
    <path d="M14 26.5v11M50 26.5v11" stroke="currentColor" stroke-width=".8" opacity=".55"/>
  </svg>`;
}

export function logoBlock(extra = '') {
  return `<a class="header__logo" href="/" aria-label="HECTOR ATELIER home">
    ${monogram(26)}
    <span class="header__wordmark">HECTOR ATELIER</span>
  </a>${extra}`;
}

export function header() {
  const nav = [
    ['/', 'Home'],
    ['/shop', 'Shop'],
    ['/collections', 'Collections'],
    ['/new-arrivals', 'New Arrivals'],
    ['/edit', 'The Edit'],
    ['/journal', 'Journal'],
    ['/about', 'About'],
  ];
  return `<header class="header" id="site-header">
    <a class="skip-link" href="#app">${L({ en: 'Skip to content', ar: 'تخطَّ إلى المحتوى' })}</a>
    <div class="wrap header__bar">
      <div style="display:flex;align-items:center;gap:10px">
        <button class="icon-btn header__burger" id="burger" aria-label="${t('Menu')}">${icon('menu')}</button>
        ${logoBlock()}
      </div>
      <nav class="header__nav" aria-label="Primary">
        ${nav.map(([href, label]) => `<a href="${href}" data-nav="${href}">${t(label)}</a>`).join('')}
      </nav>
      <div class="header__tools">
        <button class="header__lang" id="lang-toggle" aria-label="${t('Language')}">${isAr() ? 'EN' : 'ع'}</button>
        <button class="icon-btn" id="open-search" aria-label="${t('Search')}">${icon('search')}</button>
        <a class="icon-btn" href="/wishlist" aria-label="${t('Wishlist')}">${icon('heart')}<span class="badge-count" data-wish-count hidden>0</span></a>
        <a class="icon-btn" href="/account" aria-label="${t('Account')}" style="display:none">${icon('user')}</a>
        <button class="icon-btn" id="open-cart" aria-label="${t('Bag')}">${icon('bag')}<span class="badge-count" data-cart-count>0</span></button>
      </div>
    </div>
  </header>
  <div class="mega" id="mega">
    <div class="wrap mega__grid">
      <div class="mega__col">
        <h4>${t('Category')}</h4>
        <a href="/shop/hoodies">${t('Hoodies')}</a>
        <a href="/shop/sweatshirts">${t('Sweatshirts')}</a>
        <a href="/shop/jackets">${t('Jackets')}</a>
      </div>
      <div class="mega__col">
        <h4>&nbsp;</h4>
        <a href="/shop/shirts">${t('Shirts')}</a>
        <a href="/shop/pants">${t('Pants')}</a>
        <a href="/shop/sneakers">${t('Sneakers')}</a>
        <a href="/shop/accessories">${t('Accessories')}</a>
      </div>
      <div class="mega__col">
        <h4>${t('Collections')}</h4>
        <a href="/collections/new-arrivals">${t('New Arrivals')}</a>
        <a href="/collections/best-sellers">${t('Best Sellers')}</a>
        <a href="/collections/essentials">${t('The Essentials')}</a>
        <a href="/collections/winter">${t('Winter Collection')}</a>
      </div>
      <div class="mega__col">
        <h4>${t('Explore')}</h4>
        <a href="/edit">${t('The Edit')}</a>
          <a href="/films">${L({en:'Film room',ar:'أفلام هيكتور'})}</a>
        <a href="/drops">${t('Exclusive drops')}</a>
        <a href="/quiz">${t('Find your style')}</a>
        <a href="/bundle">${t('Build your own outfit')}</a>
      </div>
      <a class="mega__card wm" href="/collections/winter" data-mega-img>
        <img src="/assets/img/e/newsletter.webp" alt="Winter collection" loading="lazy">
        <span>${t('Winter Collection')}</span>
      </a>
    </div>
  </div>
  <div class="mobile-menu" id="mobile-menu">
    <div class="mobile-menu__top">
      ${monogram(28)}
      <button class="icon-btn" id="close-mobile" aria-label="${t('Close')}" style="color:inherit">${icon('close')}</button>
    </div>
    <nav class="mobile-menu__nav">
      ${[['/shop', 'Shop all'], ['/collections', 'Collections'], ['/new-arrivals', 'New Arrivals'], ['/edit', 'The Edit'], ['/quiz', 'Find your style'], ['/journal', 'Journal'], ['/about', 'About'], ['/contact', 'Contact Us']]
        .map(([href, label], i) => `<a href="${href}"><span>${t(label)}</span><small>0${i + 1}</small></a>`).join('')}
    </nav>
    <div class="mobile-menu__sub">
      ${[['/shop/hoodies', 'Hoodies'], ['/shop/sweatshirts', 'Sweatshirts'], ['/shop/jackets', 'Jackets'], ['/shop/shirts', 'Shirts'], ['/shop/pants', 'Pants'], ['/shop/sneakers', 'Sneakers'], ['/shop/accessories', 'Accessories']]
        .map(([href, label]) => `<a href="${href}">${t(label)}</a>`).join('')}
    </div>
  </div>
  <div class="search-overlay" id="search-overlay">
    <div class="wrap">
      <form class="search-overlay__form" id="search-form" role="search">
        ${icon('search')}
        <input type="search" id="search-input" placeholder="${t('Search products, categories, colours')}" autocomplete="off" aria-label="${t('Search')}">
        <button type="button" class="icon-btn" id="close-search" aria-label="${t('Close')}">${icon('close')}</button>
      </form>
      <div class="search-results" id="search-results"></div>
      <div id="search-suggest" style="margin-top:28px"></div>
    </div>
  </div>`;
}

export function footer(cats) {
  return `<footer class="footer">
    <div class="wrap">
      <div class="footer__top">
        <div class="footer__brand">
          ${monogram(34)}
          <div class="footer__word">HECTOR ATELIER</div>
          <div class="footer__slogan">${L({ en: 'BEYOND THE ORDINARY.', ar: 'أبعد من المألوف.' })}</div>
          <p class="small" style="color:rgba(244,240,232,.6);max-width:30ch">${L({ en: 'A modern menswear atelier for the man who dresses with intent.', ar: 'أتيليه ملابس رجالية حديثة للرجل اللي بيلبس بقصد.' })}</p>
        </div>
        <div>
          <h4>${t('Shop')}</h4>
          <a href="/new-arrivals">${t('New Arrivals')}</a>
          ${cats.map((c) => `<a href="/shop/${c.key}">${L(c.en ? { en: c.en, ar: c.ar } : c)}</a>`).join('')}
        </div>
        <div>
          <h4>${t('Need help?')}</h4>
          <a href="/contact">${t('Contact Us')}</a>
          <a href="/faq">FAQ</a>
          <a href="/shipping">${t('Shipping & returns')}</a>
          <a href="/returns">${t('Returns & Exchanges')}</a>
          <a href="/size-guide">${t('Size guide')}</a>
          <a href="/guarantee">${L({ en: 'Our promise', ar: 'وعدنا' })}</a>
          <a href="/track">${t('Track your order')}</a>
        </div>
        <div>
          <h4>${t('The brand')}</h4>
          <a href="/about">${t('About')}</a>
          <a href="/edit">${t('The Edit')}</a>
          <a href="/films">${L({en:'Film room',ar:'أفلام هيكتور'})}</a>
          <a href="/journal">${t('Journal')}</a>
          <a href="/members">${t('Members club')}</a>
          <a href="/referral">${L({ en: 'Refer a friend', ar: 'رشّح صاحبك' })}</a>
          <a href="/notifications">${t('Notifications')}</a>
          <a href="/gift">${t('Gift cards')}</a>
        </div>
        <div>
          <h4>${t('Newsletter')}</h4>
          <p class="small" style="color:rgba(244,240,232,.6);margin-bottom:14px">${L({ en: 'Get exclusive access to new drops, special collections, and fashion updates.', ar: 'وصول حصري للإصدارات الجديدة والمجموعات الخاصة وتحديثات الموضة.' })}</p>
          <form class="footer__form" data-newsletter>
            <input type="email" placeholder="${t('Email address')}" aria-label="${t('Email address')}" required>
            <button type="submit">${t('Subscribe')}</button>
          </form>
          <div style="display:flex;gap:6px;margin-top:18px">
            <a href="/contact" aria-label="Instagram" class="icon-btn" style="color:inherit">${icon('instagram')}</a>
            <a href="/contact" aria-label="Facebook" class="icon-btn" style="color:inherit">${icon('facebook')}</a>
            <a href="/contact" aria-label="TikTok" class="icon-btn" style="color:inherit">${icon('tiktok')}</a>
          </div>
          <p class="small" style="color:rgba(244,240,232,.42);font-size:10px;margin-top:6px">${L({ en: 'Social links are placeholders until real accounts are supplied.', ar: 'لينكات السوشيال بليس نائب لحد ما تتحط الحسابات الحقيقية.' })}</p>
        </div>
      </div>
      <div class="footer__bottom">
        <span>© 2026 HECTOR ATELIER. ${t('ALL RIGHTS RESERVED')}.</span>
        <span style="display:flex;gap:18px;flex-wrap:wrap">
          <a href="/privacy">${t('Privacy Policy')}</a>
          <a href="/terms">${t('Terms & Conditions')}</a>
          <a href="#" data-reset>${t('Clear local data')}</a>
        </span>
      </div>
      <p class="small" style="color:rgba(244,240,232,.4);font-size:10px;margin-top:16px;max-width:80ch">
        ${L({ en: 'Sample catalogue: product names, photography, prices and stock in this build are demonstration data. Orders are confirmed by the store on WhatsApp; nothing is charged on this site.', ar: 'كتالوج تجريبي: أسماء المنتجات والصور والأسعار والمخزون في النسخة دي بيانات عرض. الطلبات بتتأكد من المتجر على واتساب، ومفيش أي دفع على الموقع.' })}
      </p>
    </div>
  </footer>
  <div class="float-actions">
    <a class="fab" href="https://wa.me/201029693315?text=${encodeURIComponent('Hello HECTOR ATELIER, I have a question.')}" target="_blank" rel="noopener" aria-label="${t('Chat on WhatsApp')}">${icon('whatsapp')}</a>
    <button class="fab fab--top" id="to-top" aria-label="${t('Back to top')}">${icon('arrow')}</button>
  </div>
  <nav class="mobile-bar" aria-label="Mobile">
    <a href="/" data-bar="/"><span>${icon('sparkle')}</span>${t('Home')}</a>
    <a href="/shop" data-bar="/shop"><span>${icon('layers')}</span>${t('Shop')}</a>
    <a href="/wishlist" data-bar="/wishlist"><span>${icon('heart')}</span>${t('Wishlist')}</a>
    <a href="/cart" data-bar="/cart"><span>${icon('bag')}</span>${t('Bag')}</a>
    <a href="https://wa.me/201029693315?text=${encodeURIComponent('Hello HECTOR ATELIER, I have a question.')}" target="_blank" rel="noopener"><span>${icon('whatsapp')}</span>${L({ en: 'WhatsApp', ar: 'واتساب' })}</a>
  </nav>`;
}

export function cartDrawer() {
  return `<div class="overlay" id="overlay"></div>
  <aside class="drawer" id="cart-drawer" aria-label="${t('Bag')}" aria-hidden="true">
    <div class="drawer__head">
      <h3>${t('Bag')} <span class="small" data-drawer-count style="margin-inline-start:6px"></span></h3>
      <button class="icon-btn" id="close-cart" aria-label="${t('Close')}">${icon('close')}</button>
    </div>
    <div class="drawer__body" id="drawer-body"></div>
    <div class="drawer__foot" id="drawer-foot"></div>
  </aside>
  <div class="toasts" id="toasts" aria-live="polite"></div>`;
}

export function pageWatermark() {
  const cells = Array.from({ length: 12 }, () => `<span lang="en" dir="ltr">Abdallah Farid</span>`).join('');
  return `<div class="page-wm" aria-hidden="true">${cells}</div>`;
}

export function badges(p) {
  const out = [];
  if (p.status === 'sold-out') out.push(`<span class="badge badge--sold">${t('Sold Out')}</span>`);
  if (p.status === 'coming-soon') out.push(`<span class="badge">${t('Coming soon')}</span>`);
  if (p.tags.includes('new') && p.status !== 'sold-out') out.push(`<span class="badge badge--new">${t('New')}</span>`);
  if (p.tags.includes('bestseller')) out.push(`<span class="badge">${t('Best Sellers')}</span>`);
  if (p.compareAt > p.price) out.push(`<span class="badge badge--sale">-${Math.round(100 - (p.price / p.compareAt) * 100)}%</span>`);
  return out.join('');
}

// Product names read in Arabic, with the brand's English name beneath.
export function pName(p) {
  return `<span class="pname"><span class="pname__ar">${p.name.ar}</span><span class="pname__en" lang="en" dir="ltr">${p.name.en}</span></span>`;
}

export function productCard(p, opts = {}) {
  const img = p.img;
  const saved = state.wishlist.includes(p.id);
  const typeLabel = L(p.type);
  return `<article class="card ${opts.flat ? 'card--flat' : ''}" data-product="${p.id}">
    <div class="card__media wm ${opts.tile ? 'wm-tile' : ''} p3d" data-tilt>
      <a class="p3d__plane" href="/product/${p.slug}" aria-label="${L(p.name)}">
        <span class="p3d__shadow" aria-hidden="true"></span>
        <img class="p3d__img" src="${img.sm}" alt="${L(p.name)}" loading="lazy" width="720" height="900">
      </a>
      <div class="card__badges">${badges(p)}</div>
      <button class="card__wish ${saved ? 'is-on' : ''}" data-wish="${p.id}" aria-label="${t('Wishlist')}" aria-pressed="${saved}">${icon('heart')}</button>
      <div class="card__actions">
        <button class="btn" data-quickview="${p.id}">${t('Quick view')}</button>
        ${p.status === 'sold-out' ? `<button class="btn btn--ghost" disabled>${t('Sold out')}</button>` : `<button class="btn btn--ghost" data-quickadd="${p.id}">${t('Add to bag')}</button>`}
      </div>
      <div class="tilt__glare"></div>
    </div>
    <div class="card__body">
      <div class="card__type">${typeLabel}</div>
      <div class="card__row">
        <a class="card__name" href="/product/${p.slug}">${pName(p)}</a>
        <div class="card__swatches">${p.colors.slice(0, 4).map((c) => `<i style="background:${c.hex}" title="${L(c.name)}"></i>`).join('')}</div>
      </div>
      <div class="card__row">
        <div class="card__price">${p.compareAt > p.price ? `<s>${moneyFmt(p.compareAt)}</s>` : ''}${moneyFmt(p.price)}</div>
        <div class="small">${p.sizes.length > 1 ? `${p.sizes.length} ${t('sizes')}` : L(p.fit)}</div>
      </div>
    </div>
  </article>`;
}

export function emptyState(title, text, action = '') {
  return `<div class="empty-state">
    ${monogram(56, 'mono-empty')}
    <h2 style="margin-top:18px;font-size:22px">${title}</h2>
    <p>${text}</p>
    ${action ? `<div style="margin-top:22px">${action}</div>` : ''}
  </div>`;
}

export function stars(n = 0) {
  return `<span class="stars" aria-label="${n} out of 5">${Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 24 24" width="13" height="13" fill="${i < Math.round(n) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.1">${ICONS.star.replace(/<\/?svg[^>]*>/g, '')}</svg>`).join('')}</span>`;
}
