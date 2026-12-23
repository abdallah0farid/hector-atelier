// Core pages: home, shop, product, cart, checkout, tracking.
import { state, money, addToCart, setQty, removeLine, totals, applyCoupon, clearCoupon, toggleWish, pushRecent, saveOrder, newOrderRef, findOrder, addReview, addAlert, ORDER_STATUSES, trackView } from './store.mjs';
import { icon, monogram, productCard, badges, emptyState, t, L, stars, pName } from './components.mjs';

import { filmCard } from './films.mjs';

const fmtDate = (d) => new Date(d).toLocaleDateString(state.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ------------------------------------------------------------------ home */
export function homePage(ctx) {
  const { products, collections, looks, journal, content } = ctx;
  const newArrivals = products.filter((p) => p.collections.includes('new-arrivals')).slice(0, 8);
  const best = products.filter((p) => p.collections.includes('best-sellers')).slice(0, 8);
  const sneakers = products.filter((p) => p.cat === 'sneakers');
  const heroSneaker = sneakers[3] || sneakers[0];

  const catTiles = ctx.categories.map((c, i) => {
    const first = products.find((p) => p.cat === c.key);
    return `<a class="coll coll--third wm coll--light" href="/shop/${c.key}" data-reveal data-reveal-delay="${i * 40}">
      <span class="coll__media" data-tilt><img src="/assets/img/cat/${c.key}.webp" alt="${L(c)}" loading="lazy"></span>
      <div class="coll__body"><span class="eyebrow" style="color:rgba(244,240,232,.7)">0${i + 1}</span><h3>${L(c)}</h3><p>${L(c.tagline)}</p></div>
    </a>`;
  }).join('');

  /* The heading counts the categories that actually exist, so adding or
     removing a category can never leave the headline wrong. */
  const catCount = ctx.categories.length;
  const catCountWord = {
    en: { 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten' }[catCount] || String(catCount),
    ar: { 4: 'أربع', 5: 'خمس', 6: 'ست', 7: 'سبع', 8: 'ثماني', 9: 'تسع', 10: 'عشر' }[catCount] || String(catCount),
  };

  const lookCards = looks.slice(0, 3).map((look, i) => `<a class="coll coll--third wm coll--light" href="/edit#${look.key}" data-reveal data-reveal-delay="${i * 60}">
      <span class="coll__media" data-tilt><img src="/assets/img/looks/look-${i + 1}.webp" alt="${L(look)}" loading="lazy"></span>
      <div class="coll__body"><h3>${L(look)}</h3><p>${L(look.note)}</p></div>
    </a>`).join('');

  return {
    title: 'HECTOR ATELIER — Beyond the Ordinary',
    html: `
    <section class="hero" id="hero">
      <div class="hero__media"><img src="/assets/img/e/hero.webp" alt="HECTOR ATELIER campaign" fetchpriority="high"></div>
      <div class="hero__scrim"></div>
      <canvas class="hero__canvas" id="hero-canvas" aria-hidden="true"></canvas>
      <div class="wrap hero__content">
        <div class="hero__brand3d" id="hero-brand">
          <span class="echo" aria-hidden="true">HECTOR ATELIER</span>
          <h1>HECTOR ATELIER</h1>
        </div>
        <div class="hero__owner" aria-label="Abdallah Farid" lang="en" dir="ltr"><span><i>Abdallah Farid</i></span></div>
        <div class="hero__slogan">${L(content.BRAND.slogan)}</div>
        <p class="hero__sub">${L({ en: 'Discover a new standard of everyday luxury.', ar: 'اكتشف مستوى جديد من الفخامة اليومية.' })}</p>
        <div class="hero__actions">
          <a class="btn btn--light" href="/shop">${t('Shop Collection')}</a>
          <a class="btn btn--ghost" style="--btn-fg:var(--ivory);border-color:rgba(244,240,232,.4)" href="/about">${t('Explore the Brand')}</a>
        </div>
      </div>
      <div class="hero__meta"><span>SS/26</span><span class="hero__scroll"></span><span>${L({ en: 'Port Said', ar: 'بورسعيد' })}</span></div>
    </section>

    <div class="marquee"><div class="marquee__track">
      ${['BEYOND THE ORDINARY', 'HECTOR ATELIER', 'EGYPT — SHIPPING NATIONWIDE', 'CASH ON DELIVERY', 'NEW SEASON 26'].map((s) => `<span>${s}</span><span>—</span>`).join('')}
      ${['BEYOND THE ORDINARY', 'HECTOR ATELIER', 'EGYPT — SHIPPING NATIONWIDE', 'CASH ON DELIVERY', 'NEW SEASON 26'].map((s) => `<span>${s}</span><span>—</span>`).join('')}
    </div></div>

    <section class="section wrap">
      <div class="section-head">
        <div><div class="index">01 — ${L({ en: 'The collection', ar: 'المجموعة' })}</div><h2>${L({ en: `${catCountWord.en} categories. One standard.`, ar: `${catCountWord.ar} فئات. معيار واحد.` })}</h2></div>
        <p class="aside lede">${L({ en: 'Every piece is cut for a specific fit and documented with real measurements, so you buy once and wear it for years.', ar: 'كل قطعة مقصوصة بقصة محددة وموثقة بقياسات حقيقية، علشان تشتري مرة وتلبسها سنين.' })}</p>
      </div>
      <div class="coll-grid">${catTiles}</div>
    </section>

    <section class="section wrap">
      <div class="rail-head">
        <div><div class="index">02 — ${t('New Arrivals')}</div><h2 style="margin-top:8px">${L({ en: 'Just arrived', ar: 'وصل حالًا' })}</h2></div>
        <div class="rail-nav">
          <button data-rail-prev aria-label="Previous">${icon('arrowBack')}</button>
          <button data-rail-next aria-label="Next">${icon('arrow')}</button>
        </div>
      </div>
      <div class="rail">${newArrivals.map((p) => productCard(p)).join('')}</div>
      <div style="margin-top:30px"><a class="link-arrow" href="/new-arrivals">${t('View all')} ${icon('arrow')}</a></div>
    </section>

    <section class="section dark">
      <div class="wrap split">
        <div class="split__media wm" data-reveal><img src="/assets/img/e/aboutMain.webp" alt="HECTOR ATELIER editorial" loading="lazy"></div>
        <div class="split__text" data-reveal>
          <div class="eyebrow">${L({ en: 'The atelier', ar: 'الأتيليه' })}</div>
          <h2 style="margin-top:14px">${L({ en: 'More than just clothing.', ar: 'أكتر من مجرد ملابس.' })}</h2>
          <p style="color:rgba(244,240,232,.7)">${L({ en: 'We believe style is not about following every trend. It is about building an identity through confidence, simplicity, and attention to detail.', ar: 'إحنا مؤمنين إن الستايل مش اتباع كل ترند. الستايل إنك تبني هوية بالثقة والبساطة والاهتمام بالتفاصيل.' })}</p>
          <div style="margin-top:26px"><a class="btn btn--light" href="/about">${t('Explore the Brand')}</a></div>
        </div>
      </div>
    </section>

    <section class="section wrap">
      <div class="rail-head">
        <div><div class="index">03 — ${t('Best Sellers')}</div><h2 style="margin-top:8px">${L({ en: 'Most requested', ar: 'الأكثر طلبًا' })}</h2></div>
        <div class="rail-nav"><button data-rail-prev aria-label="Previous">${icon('arrowBack')}</button><button data-rail-next aria-label="Next">${icon('arrow')}</button></div>
      </div>
      <div class="rail">${best.map((p) => productCard(p)).join('')}</div>
    </section>

    <section class="section dark" id="showcase3d">
      <div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5vw,70px);align-items:center">
        <div data-reveal>
          <div class="eyebrow">${L({ en: '3D presentation', ar: 'عرض ثلاثي الأبعاد' })}</div>
          <h2 style="margin-top:14px">${L({ en: 'Turn the piece in your hands.', ar: 'قلّب القطعة بين إيديك.' })}</h2>
          <p style="color:rgba(244,240,232,.7);margin-top:16px;max-width:38ch">${L({ en: 'Every product page carries an interactive 3D presentation: drag to swing the silhouette, release and it settles. Built in WebGL, and it falls back to the studio photograph on older phones.', ar: 'كل صفحة منتج فيها عرض تفاعلي ثلاثي الأبعاد: اسحب لتلف القطعة، وسيبها تثبت. مبني بـ WebGL، ولو الجهاز قديم بيظهر بصورة الاستوديو.' })}</p>
          <div style="margin-top:26px;display:flex;gap:10px;flex-wrap:wrap">
            <a class="btn btn--light" href="/product/${heroSneaker.slug}">${L({ en: 'Open a product', ar: 'افتح منتج' })}</a>
            <a class="btn btn--ghost" style="--btn-fg:var(--ivory);border-color:rgba(244,240,232,.4)" href="/shop/sneakers">${t('Sneakers')}</a>
          </div>
        </div>
        <div data-reveal="scale">
          <div class="stage3d" id="stage3d">
            <img src="${heroSneaker.img.a}" alt="${L(heroSneaker.name)}" loading="lazy">
            <div class="stage3d__ring"></div>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:14px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:rgba(244,240,232,.5)">
            <span>${L(heroSneaker.name)}</span><span>${money(heroSneaker.price)}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section wrap">
      <div class="section-head">
        <div><div class="index">04 — ${t('Complete your look')}</div><h2>${L({ en: 'The Complete Look', ar: 'الإطلالة الكاملة' })}</h2></div>
        <p class="aside lede">${L({ en: 'Styled outfits. Choose the pieces, colours and sizes that work for you.', ar: 'إطلالات منسقة، اختار منها القطع والألوان والمقاسات اللي تناسبك.' })}</p>
      </div>
      <div class="coll-grid">${lookCards}</div>
      <div style="margin-top:26px"><a class="link-arrow" href="/edit">${t('The Edit')} ${icon('arrow')}</a></div>
    </section>

    <section class="section wrap film-feature">
      ${filmCard('campaign')}
      <div class="film-feature__text"><div class="eyebrow">HECTOR ATELIER · 02</div><h2>${L({en:'The Film Room',ar:'أفلام هيكتور'})}</h2><p class="lede">${L({en:'Short studies in styling and texture. Sample footage, available on demand.',ar:'لقطات قصيرة للتنسيق وتفاصيل القماش. عينات تجريبية بتشتغل لما تختارها.'})}</p><a class="btn btn--ghost" href="/films">${L({en:'Explore the films',ar:'شوف الأفلام'})}</a></div>
    </section>

    <section class="section wrap" style="padding-top:0">
      <div class="coll-grid">
        ${['winter', 'summer', 'limited'].map((key, i) => {
          const c = collections.find((x) => x.key === key);
          return `<a class="coll coll--${i === 2 ? 'wide' : 'half'} wm coll--light" href="/collections/${key}" data-reveal>
            <img src="/assets/img/e/${key}.webp" alt="${L(c)}" loading="lazy">
            <div class="coll__body"><div class="eyebrow" style="color:rgba(244,240,232,.7)">${L({ en: 'Collection', ar: 'مجموعة' })}</div><h3>${L(c)}</h3><p>${L(c.line)}</p></div>
          </a>`;
        }).join('')}
      </div>
    </section>

    <section class="section wrap" style="padding-top:0">
      <div class="section-head">
        <div><div class="index">05 — ${t('Journal')}</div><h2>${L({ en: 'The Hector Journal', ar: 'مجلة هيكتور' })}</h2></div>
        <a class="link-arrow" href="/journal">${t('View all')} ${icon('arrow')}</a>
      </div>
      <div class="grid" style="grid-template-columns:repeat(3,1fr)">
        ${journal.slice(0, 3).map((a, i) => `<a class="article-card" href="/journal/${a.key}" data-reveal data-reveal-delay="${i * 60}">
          <div class="article-card__media wm"><img src="/assets/img/e/journal-${i + 1}.webp" alt="" loading="lazy"></div>
          <div class="small">${fmtDate(a.date)} · ${a.read} ${t('min read')}</div>
          <h3 style="font-size:20px">${L({ en: a.en, ar: a.ar })}</h3>
          <p class="small">${L(a.dek)}</p>
        </a>`).join('')}
      </div>
    </section>

    <section class="section dark">
      <div class="wrap" style="text-align:center;max-width:720px;margin-inline:auto">
        <div class="eyebrow">${t('Newsletter')}</div>
        <h2 style="margin:16px 0 18px">${L({ en: 'First access, quietly delivered.', ar: 'أول وصول، بهدوء.' })}</h2>
        <p style="color:rgba(244,240,232,.7)">${L({ en: 'Get exclusive access to new drops, special collections, and fashion updates.', ar: 'وصول حصري للإصدارات الجديدة والمجموعات الخاصة وتحديثات الموضة.' })}</p>
        <form data-newsletter style="display:flex;gap:10px;max-width:460px;margin:26px auto 0;border-block-end:1px solid rgba(244,240,232,.3);padding-block-end:10px">
          <input type="email" required placeholder="${t('Email address')}" aria-label="${t('Email address')}" style="flex:1;background:none;border:0;color:var(--ivory);outline:none;font-size:14px">
          <button class="label" style="color:var(--beige)">${t('Subscribe')}</button>
        </form>
        <div style="display:flex;justify-content:center;gap:clamp(16px,4vw,54px);margin-top:56px;flex-wrap:wrap;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:rgba(244,240,232,.55)">
          <span>${icon('truck')} ${L({ en: 'Nationwide delivery', ar: 'توصيل لكل المحافظات' })}</span>
          <span>${icon('shield')} ${L({ en: 'Cash on delivery', ar: 'الدفع عند الاستلام' })}</span>
          <span>${icon('refresh')} ${L({ en: '14-day exchange', ar: 'استبدال 14 يوم' })}</span>
          <span>${icon('whatsapp')} ${L({ en: 'WhatsApp support', ar: 'دعم واتساب' })}</span>
        </div>
      </div>
    </section>`,
    mount(root, helpers) {
      helpers.mountHeroScene(root.querySelector('#hero-canvas'));
      helpers.heroTilt(root.querySelector('#hero-brand'), root.querySelector('#hero'));
      helpers.railNav(root);
      helpers.enableTilt(root);
      helpers.enableReveals(root);
      const stage = root.querySelector('#stage3d');
      if (stage) {
        helpers.tiltStage(stage);
      }
    },
  };
}

/* ------------------------------------------------------------------ shop */
export function shopPage(ctx, { category = 'all', subsection } = {}) {
  const cat = ctx.categories.find((c) => c.key === category);
  if (category !== 'all' && !cat) return shopPage(ctx);
  const inCategory = category === 'all' ? ctx.products : ctx.products.filter((p) => p.cat === category);
  const groups = cat ? [...new Map(inCategory.map((p) => [p.sub.key,p.sub])).values()] : [];
  const sub = groups.find((g) => g.key === subsection);
  if (subsection && !sub) return null;
  const base = sub ? inCategory.filter((p) => p.sub.key === sub.key) : inCategory;
  const directory = (items, active, label, style='') => `<nav class="shop-directory ${style}" aria-label="${L(label)}">${items.map((i) => `<a href="${i.href}" ${i.key === active ? 'aria-current="page"' : ''}>${L(i)} <span class="num">${i.count}</span></a>`).join('')}</nav>`;
  const all = {key:'all',en:'All',ar:'الكل'};
  const major = [{...all,href:'/shop',count:ctx.products.length}, ...ctx.categories.map(c=>({...c,href:`/shop/${c.key}`,count:ctx.products.filter(p=>p.cat===c.key).length}))];
  const minor = [{...all,href:`/shop/${category}`,count:inCategory.length}, ...groups.map(g=>({...g,href:`/shop/${category}/${g.key}`,count:inCategory.filter(p=>p.sub.key===g.key).length}))];
  const sizes = [...new Set(base.flatMap((p) => p.sizes.map((s) => s.label)))];
  const colorKeys = [...new Set(base.flatMap((p) => p.colors.map((c) => c.key)))];
  const maxPrice = Math.max(...base.map((p) => p.price));
  const minPrice = Math.min(...base.map((p) => p.price));

  return {
    title: cat ? `${L(sub || cat)} — HECTOR ATELIER` : 'Shop All — HECTOR ATELIER',
    html: `
    <div class="page-hero">
      <div class="wrap">
        <div class="eyebrow">${cat ? L({ en: 'Category', ar: 'فئة' }) : L({ en: 'Shop all', ar: 'كل المتجر' })}</div>
        <h1 style="margin-top:14px">${cat ? L(sub || cat) : L({ en: 'The Collection', ar: 'المجموعة' })}</h1>
        <p class="lede" style="margin-top:16px">${cat ? L(cat.tagline) : L({ en: 'Every piece in the atelier, filterable by size, colour and price.', ar: 'كل القطع في الأتيليه، قابلة للتصفية بالمقاس واللون والسعر.' })}</p>
      </div>
    </div>
    <section class="section wrap" style="padding-block-start:clamp(24px,4vw,44px)">
      <div class="shop-directories">
        ${directory(major,category,{en:'Categories',ar:'الأقسام'})}
        ${cat ? directory(minor,sub?.key || 'all',{en:'Subcategories',ar:'الأقسام الفرعية'},'shop-directory--sub') : ''}
      </div>
      <div class="shop-layout">
          <div class="shop-toolbar">
            <div style="display:flex;gap:14px;align-items:center">
              <button class="btn btn--ghost" id="toggle-filters" aria-expanded="false" aria-controls="filters" style="min-height:44px;padding:10px 18px">${icon('filter')} ${t('Filters')}</button>
              <span class="small" id="result-count" role="status">${base.length} ${t('products')}</span>
            </div>
            <label class="small" style="display:flex;align-items:center;gap:10px">${t('Sort by')}
              <select class="select" id="sort">
                <option value="featured">${t('Featured')}</option>
                <option value="newest">${t('Newest')}</option>
                <option value="best">${t('Best selling')}</option>
                <option value="low">${t('Price: Low to High')}</option>
                <option value="high">${t('Price: High to Low')}</option>
                <option value="discount">${t('Highest discount')}</option>
              </select>
            </label>
          </div>
        <aside class="filters" id="filters" aria-label="${t('Filters')}">
          <div class="filter-group">
            <div class="label">${t('Size')}</div>
            <div class="filter-list">
              ${sizes.map((s) => `<label><input type="checkbox" value="${s}" data-filter="size"> ${s}</label>`).join('')}
            </div>
          </div>
          <div class="filter-group">
            <div class="label">${t('Colour')}</div>
            <div class="swatch-row">
              ${colorKeys.map((k) => {
                const c = ctx.COLORS[k];
                return `<button class="swatch" data-filter="color" data-value="${k}" style="--swatch-colour:${c.hex}" title="${L(c)}" aria-label="${L(c)}" aria-pressed="false"><span class="swatch__dot" aria-hidden="true"></span><span class="swatch__text">${L(c)}</span></button>`;
              }).join('')}
            </div>
          </div>
          <div class="filter-group">
            <div class="label">${t('Price')}</div>
            <div class="price-range">
              <input type="range" id="price-max" min="${minPrice}" max="${maxPrice}" step="10" value="${maxPrice}" data-filter="price" aria-label="${t('Price')}" aria-describedby="price-out">
              <output id="price-out">${money(maxPrice)}</output>
            </div>
          </div>
          <div class="filter-group">
            <div class="label">${t('Fit')}</div>
            <div class="filter-list">
              ${[...new Map(base.map((p) => [p.fit.en,p.fit])).values()].map((f) => `<label><input type="checkbox" value="${f.en}" data-filter="fit"> ${L(f)}</label>`).join('')}
            </div>
          </div>
          <button class="link-arrow" id="clear-filters" style="margin-top:16px">${t('Clear all')}</button>
        </aside>
        <div class="shop-results">
          <h2 class="sr-only">${L({ en: 'Pieces', ar: 'القطع' })}</h2>
          <div class="product-grid" id="grid">${base.map((p) => productCard(p)).join('')}</div>
          <div id="no-results" hidden>${emptyState(t('No products match these filters'), L({ en: 'Clear a filter or two and try again.', ar: 'امسح فلتر أو اتنين وجرّب تاني.' }), `<button class="btn" id="reset-2">${t('Clear all')}</button>`)}</div>
        </div>
      </div>
    </section>`,
    mount(root, helpers) {
      helpers.enableReveals(root);
      helpers.enableTilt(root);
      helpers.shopFilters(root, ctx, base);

    },
  };
}

/* --------------------------------------------------------------- product */
export function productPage(ctx, { slug }) {
  const p = ctx.bySlug[slug];
  if (!p) return null;
  const similar = ctx.products.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  const outfit = ctx.products.filter((x) => ['pants', 'sneakers', 'accessories'].includes(x.cat) && x.id !== p.id).slice(0, 4);
  const reviews = (state.reviews[p.id] || []);
  const rating = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const recent = state.recentlyViewed.filter((id) => id !== p.id).slice(0, 4).map((id) => ctx.byId[id]).filter(Boolean);
  // One photograph per product. The tile and the product page show the same
  // frame; the 3D card presents it, it does not add views we do not have.
  const portrait = p.fullImage || {url:p.img.a};
  const plateLabels = {
    texture: L({ en: 'Fabric texture', ar: 'نسيج القماش' }),
    surface: L({ en: 'Surface texture', ar: 'ملمس السطح' }),
    stitch: L({ en: 'Stitching detail', ar: 'تفاصيل الخياطة' }),
    front_seam: L({ en: 'Front seam', ar: 'الخياطة الأمامية' }),
    collar_seam: L({ en: 'Collar seam', ar: 'خياطة الياقة' }),
    pocket: L({ en: 'Pocket detail', ar: 'تفاصيل الجيب' }),
    buckle: L({ en: 'Buckle detail', ar: 'تفاصيل الإبزيم' }),
    placket: L({ en: 'Button placket', ar: 'شريط الأزرار' }),
    zipper: L({ en: 'Zip detail', ar: 'تفاصيل السوستة' }),
  };


  return {
    title: `${L(p.name)} — HECTOR ATELIER`,
    description: L(p.desc).slice(0, 155),
    product: p,
    html: `
    <div class="wrap">
      <nav class="product-crumb" aria-label="${L({en:'Breadcrumb',ar:'مسار الصفحة'})}">
        <a href="/shop">${t('Shop')}</a> <span aria-hidden="true">/</span> <a href="/shop/${p.cat}">${L(ctx.categories.find((c) => c.key === p.cat))}</a> <span aria-hidden="true">/</span> <a href="/shop/${p.cat}/${p.sub.key}">${L(p.sub)}</a> <span aria-hidden="true">/</span> <span aria-current="page">${pName(p)}</span>
      </nav>
      <div class="pdp">
        <div class="pdp__gallery">
          <div class="pdp__main wm pdp3d${p.fullImage ? ' pdp3d--native' : ''}" id="pdp-main" ${p.fullImage ? `style="--photo-ratio:${portrait.width}/${portrait.height}"` : ''} data-pdp3d>
            <div class="pdp3d__plane" id="pdp-plane">
              <span class="pdp3d__shadow" aria-hidden="true"></span>
              <img src="${portrait.url}" alt="${L(p.name)}" id="pdp-img" fetchpriority="high">
            </div>
            <span class="pdp3d__hint">${L({ en: 'Drag to turn the piece', ar: 'اسحب لتدوير القطعة' })}</span>
            <button class="pdp3d__zoom" type="button" data-zoom="${portrait.url}" data-zoom-alt="${L(p.name)}">${icon('zoom')} <span>${L({ en: 'Zoom', ar: 'تكبير' })}</span></button>
          </div>
        </div>
        <div class="pdp__info">
          <div class="pdp__type">${L(p.type)} · ${L(p.fit)} ${t('Fit')}</div>
          <h1 class="pdp__title">${pName(p)}</h1>
          <div class="pdp__price">${p.compareAt > p.price ? `<s>${money(p.compareAt)}</s>` : ''}<span>${money(p.price)}</span>${p.compareAt > p.price ? `<em>-${Math.round(100 - (p.price / p.compareAt) * 100)}%</em>` : ''}</div>
          <p class="pdp__desc">${L(p.desc)}</p>

          <div class="opt-row"><div class="label">${t('Colour')}</div><span class="value" id="color-name">${L(p.colors[0].name)}</span></div>
          <div class="color-row" id="colors">
            ${p.colors.map((c, i) => `<button class="color-btn ${i === 0 ? 'is-on' : ''}" data-color="${c.key}" style="--swatch-colour:${c.hex}" title="${L(c.name)}" aria-label="${L(c.name)}" aria-pressed="${i===0}"><span class="swatch__dot" aria-hidden="true"></span><span class="swatch__text">${L(c.name)}</span></button>`).join('')}
          </div>

          <div class="opt-row"><div class="label">${t('Size')}</div><a class="value" href="/size-guide${p.cat==='pants' && /^\d+$/.test(p.sizes[0]?.label) ? '#waist-inches' : ''}" style="border-block-end:1px solid currentColor">${t('Size guide')}</a></div>
          <div class="sizes" id="sizes" role="group" aria-label="${t('Size')}">
            ${p.sizes.map((s) => `<button class="size-btn${s.stock === 0 ? ' is-out' : ''}" data-size="${s.label}" ${s.stock === 0 ? 'data-out="1" aria-disabled="true"' : ''}>${s.label}</button>`).join('')}
          </div>
          <div class="stock-line" id="stock-line"><span class="stock-dot"></span><span>${t('Select a size')}</span></div>
          ${p.sizes.some((s) => s.stock === 0) ? `<div class="alert-box" id="stock-alert" hidden>
            <div class="alert-box__head">${icon('bell')} <strong>${L({ en: 'Back in stock', ar: 'بلّغني لما يرجع' })}</strong></div>
            <p class="small">${L({ en: 'Leave your number and the atelier messages you on WhatsApp the moment this size is back. One message, no marketing.', ar: 'سيب رقمك والأتيليه هيبعتلك على واتساب أول ما المقاس يرجع. رسالة واحدة، ومفيش تسويق.' })}</p>
            <form id="alert-form" class="alert-box__form">
              <select name="size" aria-label="${t('Size')}">
                ${p.sizes.filter((s) => s.stock === 0).map((s) => `<option value="${s.label}">${s.label}</option>`).join('')}
              </select>
              <input name="phone" inputmode="tel" placeholder="01xxxxxxxxx" aria-label="${t('Phone number')}" required>
              <button class="btn" type="submit">${L({ en: 'Notify me', ar: 'بلّغني' })}</button>
            </form>
            <p class="small" id="alert-note" hidden></p>
          </div>` : ''}

          <div class="opt-row"><div class="label">${t('Quantity')}</div></div>
          <div class="qty" id="qty">
            <button data-q="-1" aria-label="minus">${icon('minus')}</button>
            <input type="text" inputmode="numeric" value="1" id="qty-input" aria-label="${t('Quantity')}">
            <button data-q="1" aria-label="plus">${icon('plus')}</button>
          </div>

          <div class="pdp__cta">
            <button class="btn btn--block" id="add-to-bag" ${p.status === 'sold-out' ? 'disabled' : ''}>${p.status === 'sold-out' ? t('Sold out') : t('Add to bag')}</button>
            <div class="row">
              <button class="btn btn--ghost" id="buy-now" ${p.status === 'sold-out' ? 'disabled' : ''}>${t('Buy now')}</button>
              <button class="btn btn--ghost" id="wish-btn" aria-pressed="${state.wishlist.includes(p.id)}">${icon('heart')} <span>${state.wishlist.includes(p.id) ? t('Saved') : t('Wishlist')}</span></button>
            </div>
          </div>

          <div class="pdp__assurance">
            <div>${icon('truck')}<span>${L({ en: 'Delivery in 1 working day in Port Said, 1–2 in the canal cities, 2–3 in Cairo, Giza and the Delta, 3–5 in Upper Egypt, 4–6 in the Red Sea, Sinai and Matrouh. Cash on delivery available.', ar: 'التوصيل يوم عمل واحد في بورسعيد، ويوم–يومين في مدن القناة، و2–3 في القاهرة والجيزة والدلتا، و3–5 في الصعيد، و4–6 في البحر الأحمر وسيناء ومطروح. الدفع عند الاستلام متاح.' })}</span></div>
            <div>${icon('refresh')}<span>${L({ en: '14-day size exchange on unworn pieces with tags.', ar: 'استبدال مقاس خلال 14 يوم للقطع غير المستخدمة وبالتيكيت.' })}</span></div>
            <div>${icon('whatsapp')}<span>${L({ en: 'Sizes and stock confirmed on WhatsApp before you pay.', ar: 'المقاسات والمخزون بتتأكد على واتساب قبل الدفع.' })}</span></div>
          </div>

          <div style="margin-top:26px">
            ${[
              ['details', t('Product details'), `<p>${L(p.desc)}</p><p>${L({ en: 'Fit', ar: 'القصة' })}: ${L(p.fit)} · ${L({ en: 'Reference', ar: 'الكود' })}: ${p.sku}</p>`],
              ['fabric', t('Fabric & care'), `<p><strong>${t('Material')}:</strong> ${L(p.material)}</p><p><strong>${t('Care')}:</strong> ${L(p.care)}</p>`],
              ['size', t('Size guide'), `<p>${L({ en: 'Measurements for this category are in the size guide. Sample estimates in centimetres.', ar: 'قياسات الفئة دي في دليل المقاسات. تقديرات تجريبية بالسنتيمتر.' })}</p><a class="link-arrow" href="/size-guide">${t('Size guide')} ${icon('arrow')}</a>`],
            ].map(([k, head, body], i) => `<div class="acc ${i === 0 ? 'is-open' : ''}" data-acc>
              <button class="acc__head" aria-expanded="${i === 0}">${head}<span>${icon('plus')}</span></button>
              <div class="acc__body"><div class="acc__inner">${body}</div></div>
            </div>`).join('')}
          </div>
        </div>
      </div>

      ${p.plates?.length ? `<section class="section pdp-plates${p.plates.length === 1 ? ' pdp-plates--single' : ''}">
        <div class="section-head">
          <div><div class="index">${L({ en: 'The details', ar: 'التفاصيل' })}</div><h2>${t('The details matter')}</h2></div>
          <div class="aside">
            <p class="lede">${L({ en: 'Cropped from the same studio photograph, not shot separately.', ar: 'مقصوصة من نفس صورة الاستوديو، مش تصوير منفصل.' })}</p>
            <button class="link-arrow pdp-plates__zoom" type="button" data-zoom="${portrait.url}" data-zoom-alt="${esc(L(p.name))}">${icon('zoom')} ${L({ en: 'Zoom original photo', ar: 'كبّر الصورة الأصلية' })}</button>
          </div>
        </div>
        <div class="pdp-plates__grid">
          ${p.plates.map(({ url, w, h, key }) => `<figure class="pdp-plate" style="--plate-w:${w}px">
            <div class="pdp-plate__image"><img src="${url}" alt="${plateLabels[key]}" width="${w}" height="${h}" loading="lazy"></div>
            <figcaption><span>${plateLabels[key]}</span><span class="pdp-plate__brand" lang="en" dir="ltr">Abdallah Farid</span></figcaption>
          </figure>`).join('')}
        </div>
      </section>` : ''}

      <section class="section" style="padding-top:0">
        <div class="pdp__tabs">
          <button class="is-on" data-tab="reviews">${t('Reviews')} (${reviews.length})</button>
          <button data-tab="fit">${t('Size & fit')}</button>
          <button data-tab="ship">${t('Shipping & returns')}</button>
        </div>
        <div data-panel="reviews">
          ${reviews.length ? `<div style="display:grid;gap:18px;max-width:760px">
              <div style="display:flex;align-items:center;gap:12px">${stars(rating)} <span class="small">${rating.toFixed(1)} / 5 · ${reviews.length} ${L({ en: 'reviews', ar: 'تقييم' })}</span></div>
              ${reviews.map((r) => `<div style="border-block-end:1px solid var(--line);padding-block-end:16px">
                <div style="display:flex;justify-content:space-between;gap:12px"><strong style="font-weight:500">${esc(r.name)}</strong><span class="small">${fmtDate(r.at)}</span></div>
                <div style="margin-block:6px">${stars(r.rating)} ${r.fit ? `<span class="small">· ${esc(r.fit)}</span>` : ''} ${r.verified ? `<span class="small" style="color:#3f7a4a">· ${L({ en: 'Verified purchase', ar: 'شراء موثق' })}</span>` : `<span class="small">· ${L({ en: 'Unverified', ar: 'غير موثق' })}</span>`}</div>
                <p style="margin:0">${esc(r.text)}</p>
              </div>`).join('')}
            </div>` : `<div class="review-empty">
              ${stars(0)}
              <h3 style="margin:14px 0 8px">${t('No reviews yet')}</h3>
              <p class="small">${t('Be the first to review this piece after your order arrives.')}</p>
            </div>`}
          <form id="review-form" style="margin-top:26px;max-width:560px;display:grid;gap:12px">
            <h2 class="label">${t('Write a review')}</h2>
            <div class="form-grid">
              <div class="field"><label>${t('Your name')}</label><input name="name" required></div>
              <div class="field"><label>${t('Rating')}</label>
                <select name="rating"><option value="5">5</option><option value="4">4</option><option value="3">3</option><option value="2">2</option><option value="1">1</option></select>
              </div>
              <div class="field field--full"><label>${t('How did it fit?')}</label>
                <select name="fit"><option value="">—</option><option>${t('Runs small')}</option><option>${t('True to size')}</option><option>${t('Runs large')}</option></select>
              </div>
              <div class="field field--full"><label>${t('Your review')}</label><textarea name="text" required></textarea></div>
            </div>
            <p class="small">${L({ en: 'Reviews are published only after the atelier receives them on WhatsApp. Nothing is written for you and no rating is invented.', ar: 'التقييمات بتتنشر بس بعد ما توصل الأتيليه على واتساب. مفيش كلام مكتوب نيابة عنك ولا نجوم من عندنا.' })}</p>
            <button class="btn" type="submit">${t('Submit')}</button>
            <p class="small" id="review-note" hidden></p>
          </form>
        </div>
        <div data-panel="fit" hidden>
          <div class="two-col">
            <div class="prose"><h3>${L(p.fit)} ${t('Fit')}</h3><p>${L({ en: 'This piece is cut', ar: 'القطعة دي مقصوصة' })} ${L(p.fit)}. ${L({ en: 'Check the size guide for chest, shoulder, length and sleeve before choosing; if you are between sizes on an oversized cut, take the smaller one.', ar: 'شوف دليل المقاسات للصدر والكتف والطول والكم قبل الاختيار؛ لو بين مقاسين في قصة أوفرسايز، خد الأصغر.' })}</p>
            <a class="link-arrow" href="/size-guide">${t('Size guide')} ${icon('arrow')}</a></div>
            <div class="panel"><h2 class="label">${t('Available sizes')}</h2>
              <div class="sizes" style="margin-top:12px">${p.sizes.map((s) => `<span class="size-btn" style="${s.stock === 0 ? 'opacity:.4;text-decoration:line-through' : ''}">${s.label}</span>`).join('')}</div>
            </div>
          </div>
        </div>
        <div data-panel="ship" hidden>
          <div class="prose">
            <h3>${t('Shipping & returns')}</h3>
            <p>${L({ en: `Port Said and Port Fouad 1 working day, Ismailia, Suez and Damietta 1–2, the Delta and Alexandria 2–3, Cairo and Giza 2–3, Upper Egypt 3–5, the Red Sea, Sinai, Matrouh and the New Valley 4–6. Fees from ${money(ctx.SHIPPING.zones.portsaid.fee,'en')}, free from ${money(ctx.SHIPPING.freeOver,'en')}. Cash on delivery available everywhere.`, ar: `بورسعيد وبورفؤاد يوم عمل واحد، الإسماعيلية والسويس ودمياط 1–2، الدلتا والإسكندرية 2–3، القاهرة والجيزة 2–3، الصعيد 3–5، البحر الأحمر وسيناء ومطروح والوادي الجديد 4–6. الرسوم من ${money(ctx.SHIPPING.zones.portsaid.fee,'ar')}، ومجاني من ${money(ctx.SHIPPING.freeOver,'ar')}. الدفع عند الاستلام متاح في كل مكان.` })}</p>
            <p>${L({ en: '14-day exchange on unworn pieces with tags. Contact us on WhatsApp with your order reference first.', ar: 'استبدال خلال 14 يوم للقطع غير المستخدمة وبالتيكيت. كلّمنا على واتساب برقم الطلب الأول.' })}</p>
            <a class="link-arrow" href="/shipping">${t('Shipping & returns')} ${icon('arrow')}</a>
          </div>
        </div>
      </section>

      ${p.cat==='pants' && p.sub.key.includes('jeans') ? `<section class="pdp-film"><div><h2>${L({en:'A closer look at denim',ar:'نظرة أقرب على الجينز'})}</h2><p class="small">${L({en:'A sample of denim construction, not footage of this piece.',ar:'عينة لخياطة الجينز، مش تصوير للقطعة دي.'})}</p></div>${filmCard('garment')}</section>` : ''}
      <section class="section" style="padding-top:0">
        <div class="rail-head"><div><div class="index">${t('Complete your look')}</div><h2 style="margin-top:8px">${t('Complete your look')}</h2></div>
        <div class="rail-nav"><button data-rail-prev aria-label="Previous">${icon('arrowBack')}</button><button data-rail-next aria-label="Next">${icon('arrow')}</button></div></div>
        <div class="rail">${outfit.map((x) => productCard(x)).join('')}</div>
      </section>
      <section class="section" style="padding-top:0">
        <div class="rail-head"><div><div class="index">${t('You may also like')}</div><h2 style="margin-top:8px">${t('Similar pieces')}</h2></div></div>
        <div class="product-grid">${similar.map((x) => productCard(x)).join('')}</div>
      </section>
      ${recent.length ? `<section class="section" style="padding-top:0">
        <div class="rail-head"><div><div class="index">${t('Recently viewed')}</div></div></div>
        <div class="rail">${recent.map((x) => productCard(x, { flat: true })).join('')}</div>
      </section>` : ''}
    </div>`,
    mount(root, helpers) {
      pushRecent(p.id); trackView(p.id);
      helpers.enableTilt(root);
      helpers.enableReveals(root);
      helpers.productDetail(root, p, ctx);
      helpers.mountPdp3d?.(root.querySelector('[data-pdp3d]'));
      helpers.mountZoom?.(root);
      helpers.railNav(root);
    },
  };
}

/* ------------------------------------------------------------------ cart */
export function cartPage(ctx) {
  const sum = totals(ctx.byId, { zone: ctx.SHIPPING.zones.portsaid, freeOver: ctx.SHIPPING.freeOver });
  return {
    title: 'Bag — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Bag')}</div><h1 style="margin-top:12px">${t('Your bag')}</h1></div></div>
    <section class="section wrap" style="padding-block-start:clamp(24px,4vw,44px)">
      ${sum.lines.length ? `<div class="checkout-grid">
        <div>
          ${sum.lines.map((l) => `<div class="cart-line" style="grid-template-columns:110px 1fr auto">
            <a class="cart-line__img wm" href="/product/${l.product.slug}"><img src="${l.product.img.sm}" alt=""></a>
            <div>
              <a class="cart-line__name" href="/product/${l.product.slug}">${pName(l.product)}</a>
              <div class="cart-line__meta">${L(l.colorObj.name)} · ${l.size} · ${L(l.product.fit)}</div>
              <div class="cart-line__ops">
                <div class="qty"><button data-qty="-1" data-key="${l.key}" aria-label="minus">${icon('minus')}</button><input value="${l.qty}" data-qty-input="${l.key}" aria-label="${t('Quantity')}"><button data-qty="1" data-key="${l.key}" aria-label="plus">${icon('plus')}</button></div>
                <button class="cart-line__rm" data-remove="${l.key}">${t('Remove')}</button>
              </div>
            </div>
            <div style="text-align:end"><div class="cart-line__price">${money(l.lineTotal)}</div></div>
          </div>`).join('')}
          <div style="display:flex;gap:12px;margin-top:22px;flex-wrap:wrap">
            <a class="btn btn--ghost" href="/shop">${t('Continue shopping')}</a>
            <a class="btn" href="/checkout">${t('Checkout')}</a>
          </div>
        </div>
        <div class="summary-card">
          <h2 class="summary-title">${t('Order summary')}</h2>
          <div class="totals">
            <div><span>${t('Subtotal')}</span><span>${money(sum.subtotal)}</span></div>
            <div><span>${t('Shipping')}</span><span>${sum.shipping ? money(sum.shipping) : t('Free')}</span></div>
            ${sum.discount ? `<div><span>${t('Discount')}</span><span>−${money(sum.discount)}</span></div>` : ''}
            <div class="grand"><span>${t('Total')}</span><span>${money(sum.total)}</span></div>
          </div>
          <form id="coupon-form" style="display:flex;gap:8px;margin-block:14px">
            <input name="code" placeholder="${t('Coupon code')}" style="flex:1;border:1px solid var(--line);background:#fff;padding:11px 12px;font-size:13px">
            <button class="btn btn--ghost" style="min-height:44px;padding:10px 16px">${t('Apply')}</button>
          </form>
          ${(() => {
            const cfg = ctx.content.MEMBERS;
            const pts = Math.floor((sum.subtotal / 100) * cfg.earnPer100);
            if (!pts) return '';
            return `<div class="loyalty-line" style="margin-top:14px;padding-top:14px;border-block-start:1px solid var(--line)">
              <div style="display:flex;justify-content:space-between;gap:12px"><span class="small">${L({ en: 'Members points on this order', ar: 'نقاط العضوية على الطلب ده' })}</span><span class="small num">+${pts} ${t('Points')}</span></div>
              <p class="small" style="margin-top:6px">${L({
                en: `Worth ${pts * cfg.redeemValue} EGP once the store confirms the order. Points are added on confirmation, not when the message is sent.`,
                ar: `بقيمة ${pts * cfg.redeemValue} ج.م بعد ما المتجر يأكد الطلب. النقاط بتتضاف عند التأكيد، مش بمجرد إرسال الرسالة.`,
              })}</p>
            </div>`;
          })()}
          <p class="small" style="margin-top:14px">${L({ en: 'Shipping is estimated from Port Said and recalculated by governorate at checkout.', ar: 'الشحن تقدير من بورسعيد وبيتحسب بالظبط حسب المحافظة في صفحة الطلب.' })}</p>
        </div>
      </div>` : emptyState(t('Your bag is empty'), L({ en: 'Nothing here yet. Start with the essentials.', ar: 'لسه مفيش حاجة. ابدأ بالأساسيات.' }), `<a class="btn" href="/shop">${t('Shop all')}</a>`)}
    </section>`,
    mount(root, helpers) { helpers.cartPageBind(root, ctx); },
  };
}

/* -------------------------------------------------------------- checkout */
export function checkoutPage(ctx) {
  return {
    title: 'Checkout — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Checkout')}</div><h1 style="margin-top:12px">${L({ en: 'Complete your order', ar: 'كمّل طلبك' })}</h1>
      <p class="lede" style="margin-top:14px">${L({ en: 'Four steps: your details, the address, a review, then the WhatsApp handoff. Nothing is charged here.', ar: 'أربع خطوات: بياناتك، العنوان، مراجعة، وبعدها التحويل على واتساب. مفيش أي دفع هنا.' })}</p></div></div>
    <section class="section wrap" style="padding-block-start:clamp(24px,4vw,44px)" id="checkout-root">
      <div class="checkout-grid">
        <div id="checkout-steps"></div>
        <div class="summary-card" id="checkout-summary"></div>
      </div>
    </section>`,
    mount(root, helpers) { helpers.checkout(root, ctx); },
  };
}

/* ---------------------------------------------------------------- track */
export function trackPage(ctx) {
  return {
    title: 'Track your order — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Order tracking')}</div><h1 style="margin-top:12px">${t('Track your order')}</h1>
      <p class="lede" style="margin-top:14px">${t('Enter the reference and the phone used at checkout.')}</p></div></div>
    <section class="section wrap" style="padding-block-start:clamp(24px,4vw,44px)">
      <div class="two-col">
        <form class="panel" id="track-form" style="display:grid;gap:14px">
          <div class="field"><label>${t('Order reference')}</label><input name="ref" placeholder="HA-261212-AB12" required></div>
          <div class="field"><label>${t('Phone number')}</label><input name="phone" inputmode="tel" placeholder="01xxxxxxxxx" required></div>
          <button class="btn" type="submit">${t('Find my order')}</button>
          <p class="small">${L({ en: 'In this build, orders are stored on the device that placed them. Nothing is sent to a server.', ar: 'في النسخة دي الطلبات بتتخزن على الجهاز اللي اتعمل عليه. مفيش حاجة بتتبعت لسيرفر.' })}</p>
        </form>
        <div id="track-result"></div>
      </div>
    </section>`,
    mount(root, helpers) { helpers.track(root, ctx); },
  };
}

/* ------------------------------------------------------------- promise */
export function guaranteePage(ctx) {
  const rows = [
    ['shield', { en: 'The piece you see is the piece you get', ar: 'القطعة اللي بتشوفها هي اللي بتوصلك' },
      { en: 'Every photograph on this site is of the actual piece in the catalogue. No renders stand in for a garment, and no product is shown without a real photo.',
        ar: 'كل صورة على الموقع لقطعة حقيقية من الكتالوج. مفيش رسم بديل عن قطعة، ومفيش منتج معروض من غير صورة حقيقية.' }],
    ['check', { en: 'The price you see is the price you pay', ar: 'السعر اللي بتشوفه هو اللي بتدفعه' },
      { en: 'Prices are in Egyptian pounds. Shipping is added by governorate and shown in the bag before you send anything. You pay the courier in cash when your order arrives.',
        ar: 'الأسعار بالجنيه المصري. الشحن بيتحسب حسب المحافظة وبيظهر في السلة قبل ما تبعت أي حاجة. بتدفع للمندوب نقدًا عند استلام الطلب.' }],
    ['star', { en: 'No invented reviews, ratings or discounts', ar: 'مفيش تقييمات ولا نجوم ولا خصومات من عندنا' },
      { en: 'There are no sample reviews and no crossed-out prices on this store. A review appears only after a customer sends it to the atelier, and a price drop is a real price drop.',
        ar: 'مفيش تقييمات تجريبية ولا أسعار مشطوبة على المتجر. التقييم بيظهر بس بعد ما العميل يبعته للأتيليه، والتخفيض بيكون تخفيض حقيقي.' }],
    ['refresh', { en: '14-day size exchange', ar: 'استبدال مقاس خلال 14 يوم' },
      { en: 'Unworn pieces with tags can be exchanged within 14 days of delivery. Message the atelier on WhatsApp with the order reference first.',
        ar: 'القطع غير المستخدمة وبالتيكيت بتتبدل خلال 14 يوم من الاستلام. كلّم الأتيليه على واتساب برقم الطلب الأول.' }],
    ['truck', { en: 'Delivery windows we hold to', ar: 'مواعيد توصيل بنلتزم بيها' },
      { en: 'Port Said and Port Fouad 1 working day, canal cities 1–2, Cairo, Giza and the Delta 2–3, Upper Egypt 3–5, the Red Sea, Sinai and Matrouh 4–6. Stock and size are confirmed on WhatsApp before dispatch.',
        ar: 'بورسعيد وبورفؤاد يوم عمل واحد، مدن القناة 1–2، القاهرة والجيزة والدلتا 2–3، الصعيد 3–5، البحر الأحمر وسيناء ومطروح 4–6. التوفر والمقاس بيتأكدوا على واتساب قبل الشحن.' }],
    ['whatsapp', { en: 'A person answers', ar: 'حد بيرد عليك' },
      { en: 'Every order, exchange and question goes to the atelier on WhatsApp with a reference number, so you are talking to the store, not a form.',
        ar: 'كل طلب واستبدال وسؤال بيروح للأتيليه على واتساب برقم مرجعي، فإنت بتتكلم مع المتجر مش مع فورم.' }],
  ];
  return {
    title: 'Our promise — HECTOR ATELIER',
    description: 'What HECTOR ATELIER guarantees on every order: the piece you see, the price you pay, real reviews only, 14-day exchange and delivery windows.',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${L({ en: 'Our promise', ar: 'وعدنا' })}</div>
      <h1 style="margin-top:12px">${L({ en: 'Six things this store promises', ar: 'ست حاجات المتجر بيوعدك بيها' })}</h1>
      <p class="lede" style="margin-top:14px">${L({ en: 'Short, checkable, and written down so you can hold us to them.', ar: 'قصيرة وقابلة للتحقق ومكتوبة عشان تحاسبنا عليها.' })}</p></div></div>
    <section class="section wrap" style="padding-block-start:clamp(24px,4vw,44px)">
      <div class="promise-grid">
        ${rows.map(([ic, head, body], i) => `<div style="background:var(--paper,#f7f4ee);padding:clamp(20px,3vw,34px)">
          <div style="display:flex;align-items:center;gap:10px;color:var(--muted)">
            <span style="width:26px;height:26px;display:inline-flex">${icon(ic)}</span>
            <span class="index">${String(i + 1).padStart(2, '0')}</span>
          </div>
          <h3 style="margin:14px 0 10px;font-size:clamp(18px,2.2vw,24px)">${L(head)}</h3>
          <p style="margin:0;color:var(--muted);line-height:1.75">${L(body)}</p>
        </div>`).join('')}
      </div>

      <div class="panel" style="margin-top:28px;padding:clamp(20px,3vw,32px)">
        <div class="eyebrow">${L({ en: 'What is not on this site yet', ar: 'اللي لسه مش موجود على الموقع' })}</div>
        <ul style="margin:14px 0 0;padding-inline-start:18px;line-height:1.9;color:var(--muted)">
          <li>${L({ en: 'Automatic email: order and stock messages arrive on WhatsApp, not by email.', ar: 'الإيميل التلقائي: رسايل الطلب والتوفر بتوصل على واتساب مش على الإيميل.' })}</li>
          <li>${L({ en: 'Live stock sync: the atelier confirms stock on WhatsApp because the catalogue is not connected to a live inventory system.', ar: 'مزامنة المخزون لايف: الأتيليه بيأكد التوفر على واتساب لأن الكتالوج مش متوصل بنظام مخزون لايف.' })}</li>
        </ul>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px">
          <a class="btn" href="/contact">${L({ en: 'Talk to the atelier', ar: 'كلّم الأتيليه' })}</a>
          <a class="btn btn--ghost" href="/shipping">${t('Shipping & returns')}</a>
          <a class="btn btn--ghost" href="/faq">FAQ</a>
        </div>
      </div>
    </section>`,
  };
}
