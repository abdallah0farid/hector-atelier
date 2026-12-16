// Remaining pages: collections, edit, journal, about, support, quiz, members,
// drops, gift, bundle, search, account, wishlist, 404.
import { state, money, addToCart, lineKey, toggleWish, addAlert, joinMember, addSearch, findOrder, saveOrder, newOrderRef, totals, ORDER_STATUSES, referralCode, memberPoints } from './store.mjs';
import { icon, monogram, productCard, emptyState, t, L, stars, pName } from './components.mjs';

import { filmCard } from './films.mjs';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (d) => new Date(d).toLocaleDateString(state.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/* ----------------------------------------------------------- collections */
export function collectionPage(ctx, { key }) {
  const c = ctx.collections.find((x) => x.key === key);
  if (!c) return null;
  const items = ctx.products.filter(c.rule);
  return {
    title: `${L(c)} — HECTOR ATELIER`,
    html: `<div class="page-hero" style="border:0;padding-block-end:0"><div class="wrap">
        <div class="eyebrow">${L({ en: 'Collection', ar: 'مجموعة' })}</div>
        <h1 style="margin-top:14px">${L(c)}</h1>
        <p class="lede" style="margin-top:16px">${L(c.line)}</p>
      </div></div>
      <div class="wrap" style="margin-top:34px"><div class="coll coll--full wm coll--light"><img src="/assets/img/e/${key in ctx.images.editorial.collections ? key : 'essentials'}.webp" alt="${L(c)}"><div class="coll__body"><span class="eyebrow" style="color:rgba(244,240,232,.7)">${items.length} ${t('pieces')}</span></div></div></div>
      <section class="section wrap"><div class="product-grid">${items.map((p) => productCard(p)).join('')}</div></section>
      ${['winter','summer','essentials'].includes(key) ? `<section class="wrap section film-feature">${filmCard('collection')}<div class="film-feature__text"><h2>${L({en:'Collection film sample',ar:'عينة لفيلم المجموعة'})}</h2><p class="lede">${L({en:'A styling reference, not footage of the pieces above.',ar:'فيديو للإلهام في التنسيق، مش تصوير للقطع اللي فوق.'})}</p><a class="btn btn--ghost" href="/films">${L({en:'See all films',ar:'شوف كل الأفلام'})}</a></div></section>` : ''}`,
    mount(root, helpers) { helpers.enableTilt(root); helpers.enableReveals(root); },
  };
}

export function newArrivalsPage(ctx) { return collectionPage(ctx, { key: 'new-arrivals' }); }
export function bestSellersPage(ctx) { return collectionPage(ctx, { key: 'best-sellers' }); }

/* --------------------------------------------------------------- the edit */
export function editPage(ctx) {
  const index = ctx.looks.map(look => `<a href="#${look.key}">${L(look)}</a>`).join('');
  const looks = ctx.looks.map((look, i) => {
    const items = look.items.map(slug => ctx.bySlug[slug]);
    const total = items.reduce((sum,p) => sum + p.price, 0);
    const image = p => `<img src="${p.img.sm}" alt="${esc(L(p.name))}" width="576" height="720" loading="lazy">`;
    return `<article class="edit-story wrap" id="${look.key}" aria-labelledby="${look.key}-title">
      <figure class="edit-art${look.photo?' edit-art--portrait':''}">
        ${look.photo ? `<div class="edit-photo wm" data-tilt><img src="${look.photo}" alt="${esc(L(look))}" width="720" height="900" loading="lazy"></div>` : `<div class="edit-composition" data-tilt>${items.map(p => `<span>${image(p)}</span>`).join('')}</div>`}
        <figcaption>${look.photo ? L({en:'Style inspiration. The catalogue pieces are shown separately below.',ar:'صورة للإلهام. صور قطع الكتالوج موجودة بشكل منفصل تحت.'}) : L({en:'Catalogue pieces styled together.',ar:'تنسيق من صور قطع الكتالوج.'})}</figcaption>
      </figure>
      <div class="edit-copy" tabindex="-1">
        <div class="eyebrow"><bdi>${String(i+1).padStart(2,'0')}</bdi> · ${L(look.tag)}</div>
        <h2 id="${look.key}-title">${L(look)}</h2>
        <p class="lede">${L(look.note)}</p>
        <details class="look-buy">
          <summary class="btn">${L({ en: 'Shop this look', ar: 'تسوق الإطلالة' })}<span aria-hidden="true" class="look-buy__marker"></span></summary>
          <p class="small">${L({en:'Choose a size, then a colour when there is more than one. Add pieces one at a time.',ar:'اختار المقاس، ولو فيه أكتر من لون اختار اللون. ضيف القطع واحدة واحدة.'})}</p>
          ${items.map(p => {
            const available = p.status !== 'sold-out' && p.sizes.some(s=>s.stock>0);
            return `<form class="look-piece" data-look-piece="${p.id}">
              <a href="/product/${p.slug}" class="look-piece__img">${image(p)}</a>
              <div class="look-piece__info"><a href="/product/${p.slug}">${pName(p)}</a><span class="num">${money(p.price)}</span></div>
              ${available ? `<div class="look-piece__actions">
                <label>${L({en:'Size',ar:'المقاس'})}<select class="select" name="size" required><option value="" selected disabled>${L({en:'Choose a size',ar:'اختر المقاس'})}</option>${p.sizes.map(s=>`<option value="${esc(s.label)}" ${s.stock>0?'':'disabled'}>${esc(s.label)}${s.stock>0?'':` (${L({en:'Unavailable',ar:'غير متاح'})})`}</option>`).join('')}</select></label>
                <label>${L({en:'Colour',ar:'اللون'})}${p.colors.length===1?`<input type="hidden" name="color" value="${esc(p.colors[0].key)}"><span class="look-fixed-color"><i aria-hidden="true" style="--swatch-colour:${p.colors[0].hex}"></i>${esc(L(p.colors[0].name))}</span>`:`<select class="select" name="color" required><option value="" selected disabled>${L({en:'Choose a colour',ar:'اختر اللون'})}</option>${p.colors.map(c=>`<option value="${esc(c.key)}">${esc(L(c.name))}</option>`).join('')}</select>`}</label>
                <button class="btn btn--ghost" type="submit">${L({en:'Add to bag',ar:'ضيف للسلة'})}</button>
              </div><span class="look-piece__status small" data-look-status role="status"></span>` : `<span class="small">${L({en:'Unavailable',ar:'غير متاح'})}</span>`}
            </form>`;
          }).join('')}
          <p class="look-total"><span>${L({en:'Total for all pieces',ar:'مجموع أسعار كل القطع'})}</span> <bdi>${money(total)}</bdi></p>
        </details>
      </div>
    </article>`;
  }).join('');
  return {
    title: 'The Hector Edit | HECTOR ATELIER',
    html: `<div class="page-hero edit-mast"><div class="wrap"><div class="eyebrow">HECTOR ATELIER · 01</div><h1>${L({en:'The Hector Edit',ar:'لوك بوك هيكتور'})}</h1><p class="lede">${L({en:'Nine ways to get dressed. From everyday neutrals to winter layers, with pieces you can build on.',ar:'تسع إطلالات من الدرجات الهادية لطبقات الشتا، تقدر تبدأ منها وتختار القطع اللي تناسبك.'})}</p><nav class="edit-index" aria-label="${L({en:'Looks',ar:'الإطلالات'})}">${index}</nav></div></div>${looks}<div class="wrap edit-end"><a class="btn btn--ghost" href="/films">${L({en:'Explore the film room',ar:'شوف أفلام هيكتور'})}</a></div>`,
    mount(root, helpers) {
      helpers.enableTilt(root);
      root.querySelectorAll('.look-buy').forEach((panel)=>panel.addEventListener('toggle',()=>{
        if(panel.open && window.matchMedia('(max-width:700px)').matches){
          const copy=panel.closest('.edit-copy');copy.scrollIntoView({block:'start',behavior:'instant'});
        }
      }));
      root.querySelectorAll('[data-look-piece]').forEach(form => form.addEventListener('submit',e => {
        e.preventDefault();
        const p=ctx.byId[form.dataset.lookPiece], size=form.elements.size.value, color=form.elements.color.value;
        if (!p.sizes.some(s=>s.label===size&&s.stock>0) || !p.colors.some(c=>c.key===color) || p.status==='sold-out') return;
        const status=form.querySelector('[data-look-status]');
        const quantity=state.cart.find(item=>item.key===lineKey(p.id,color,size))?.qty||0;
        if(quantity>=p.sizes.find(s=>s.label===size).stock){
          status.textContent=L({en:'The available quantity is already in your bag.',ar:'الكمية المتاحة موجودة بالفعل في السلة.'}); return;
        }
        addToCart(p,{size,color,silent:true});
        status.textContent=L({en:'Added to your bag.',ar:'اتضافت للسلة.'});
      }));
    },
  };
}

/* ---------------------------------------------------------------- journal */
export function journalPage(ctx) {
  return {
    title: 'The Hector Journal — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Journal')}</div><h1 style="margin-top:14px">${L({ en: 'The Hector Journal', ar: 'مجلة هيكتور' })}</h1>
      <p class="lede" style="margin-top:16px">${L({ en: 'Notes on fit, colour and building a wardrobe that lasts.', ar: 'ملاحظات عن القصة واللون وبناء خزانة تعيش.' })}</p></div></div>
      <section class="section wrap"><div class="grid" style="grid-template-columns:repeat(3,1fr)">
        ${ctx.journal.map((a, i) => `<a class="article-card" href="/journal/${a.key}" data-reveal data-reveal-delay="${(i % 3) * 60}">
          <div class="article-card__media wm"><img src="/assets/img/e/journal-${(i % 6) + 1}.webp" alt="" loading="lazy"></div>
          <div class="small">${fmtDate(a.date)} · ${a.read} ${t('min read')}</div>
          <h3 style="font-size:22px">${L({ en: a.en, ar: a.ar })}</h3>
          <p class="small">${L(a.dek)}</p>
          <span class="link-arrow" style="margin-top:6px">${t('Read')} ${icon('arrow')}</span>
        </a>`).join('')}
      </div></section>`,
    mount(root, helpers) { helpers.enableReveals(root); },
  };
}

export function articlePage(ctx, { key }) {
  const a = ctx.journal.find((x) => x.key === key);
  if (!a) return null;
  const idx = ctx.journal.indexOf(a);
  const more = ctx.journal.filter((x) => x.key !== key).slice(0, 2);
  return {
    title: `${L({ en: a.en, ar: a.ar })} — HECTOR ATELIER`,
    description: L(a.dek),
    html: `<article>
      <div class="page-hero" style="border:0"><div class="wrap" style="max-width:900px">
        <div class="eyebrow">${t('Journal')} · ${fmtDate(a.date)}</div>
        <h1 style="margin-top:16px;font-size:clamp(30px,5vw,64px)">${L({ en: a.en, ar: a.ar })}</h1>
        <p class="lede" style="margin-top:18px">${L(a.dek)}</p>
      </div></div>
      <div class="wrap" style="max-width:1100px"><div class="coll coll--full wm"><img src="/assets/img/e/journal-${(idx % 6) + 1}.webp" alt=""></div></div>
      <div class="section wrap" style="max-width:760px">
        <div class="prose" style="font-size:17px">
          ${L(a.body).map((p) => `<p style="color:var(--ink);opacity:.86;line-height:1.8">${esc(p)}</p>`).join('')}
        </div>
        <div style="margin-top:36px;padding-top:24px;border-block-start:1px solid var(--line);display:flex;gap:12px;flex-wrap:wrap">
          <a class="btn" href="/shop">${t('Shop all')}</a>
          <a class="btn btn--ghost" href="/journal">${t('Journal')}</a>
        </div>
      </div>
      <section class="section wrap" style="padding-top:0">
        <div class="section-head"><h2 style="font-size:26px">${L({ en: 'More from the journal', ar: 'المزيد من المجلة' })}</h2></div>
        <div class="grid" style="grid-template-columns:repeat(2,1fr)">
          ${more.map((m, i) => `<a class="article-card" href="/journal/${m.key}">
            <div class="article-card__media wm"><img src="/assets/img/e/journal-${(ctx.journal.indexOf(m) % 6) + 1}.webp" alt=""></div>
            <h3 style="font-size:20px">${L({ en: m.en, ar: m.ar })}</h3>
          </a>`).join('')}
        </div>
      </section>
    </article>`,
    mount() {},
  };
}

/* ------------------------------------------------------------------ about */
export function aboutPage(ctx) {
  return {
    title: 'About — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${L({ en: 'The atelier', ar: 'الأتيليه' })}</div>
      <h1 style="margin-top:14px">${L(ctx.content.ABOUT.heading)}</h1></div></div>
    <div class="wrap"><div class="coll coll--full wm coll--light" style="margin-top:26px"><picture><source media="(max-width:760px)" srcset="/assets/img/e/aboutMain.webp"><img src="/assets/img/e/aboutWide.webp" alt="HECTOR ATELIER identity plate"></picture></div></div>
    <section class="section wrap">
      <div class="two-col">
        <div class="prose">${L(ctx.content.ABOUT.story).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        <div style="display:grid;place-items:center;gap:20px">
          <canvas id="coin" style="width:260px;height:260px"></canvas>
          <div class="eyebrow">${t('The monogram')}</div>
          <p class="small" style="text-align:center;max-width:30ch">${L({ en: 'The HECTOR monogram: an H cut inside a fine ring, drawn to work at embroidery scale and at label scale.', ar: 'مونوجرام هيكتور: حرف H داخل حلقة رفيعة، مرسوم يشتغل بحجم التطريز وبحجم اللابل.' })}</p>
        </div>
      </div>
    </section>
    <section class="section dark">
      <div class="wrap">
        <div class="eyebrow">${t('Our philosophy')}</div>
        <h2 style="margin-top:14px">${L(ctx.content.ABOUT.philosophy)}</h2>
        <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:44px">
          ${ctx.content.ABOUT.pillars.map((p, i) => `<div data-reveal data-reveal-delay="${i * 70}">
            <div class="eyebrow">0${i + 1}</div>
            <h3 style="margin:10px 0 8px">${L(p.t)}</h3>
            <p style="color:rgba(244,240,232,.68)">${L(p.d)}</p>
          </div>`).join('')}
        </div>
      </div>
    </section>
    <section class="section wrap two-col">
      <div class="split__media wm"><img src="/assets/img/e/aboutSecondary.webp" alt=""></div>
      <div class="prose">
        <h2>${L({ en: 'What we do not claim', ar: 'اللي مش بنقوله' })}</h2>
        <p>${L({ en: 'This is a new label. We do not publish manufacturing origins, certifications or sustainability claims until they are documented. What is on this site about fabric is sample copy that the store owner will replace with the real specifications.', ar: 'ده براند جديد. مش بننشر بلد التصنيع أو شهادات أو ادعاءات استدامة لحد ما تكون موثقة. اللي مكتوب عن الأقمشة هنا نصوص تجريبية وصاحب المتجر هيستبدلها بالمواصفات الحقيقية.' })}</p>
        <a class="link-arrow" href="/contact">${t('Contact Us')} ${icon('arrow')}</a>
      </div>
    </section>`,
    mount(root, helpers) {
      helpers.enableReveals(root);
      helpers.mountCoin(root.querySelector('#coin'));
    },
  };
}

/* ---------------------------------------------------------------- support */
export function contactPage(ctx) {
  return {
    title: 'Contact — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Need help?')}</div><h1 style="margin-top:14px">${L({ en: 'Talk to the atelier', ar: 'كلّم الأتيليه' })}</h1></div></div>
    <section class="section wrap two-col contact-cols">
      <form class="panel" id="contact-form" style="display:grid;gap:14px">
        <div class="field"><label>${t('Full name')}</label><input name="name" required></div>
        <div class="field"><label>${t('Phone number')}</label><input name="phone" inputmode="tel" required></div>
        <div class="field"><label>${L({ en: 'Message', ar: 'الرسالة' })}</label><textarea name="message" required></textarea></div>
        <button class="btn" type="submit">${L({ en: 'Send on WhatsApp', ar: 'ابعت على واتساب' })}</button>
        <p class="small">${L({ en: 'This opens WhatsApp with your message ready to send. Nothing is submitted to a server.', ar: 'ده بيفتح واتساب ورسالتك جاهزة للإرسال. مفيش حاجة بتتبعت لسيرفر.' })}</p>
      </form>
      <div>
        <h3 style="margin-bottom:6px">${L({ en: 'Direct lines', ar: 'خطوط مباشرة' })}</h3>
        <div class="contact-list">
          <a class="contact-row" href="https://wa.me/201029693315" target="_blank" rel="noopener">
            <span class="contact-row__ico">${icon('whatsapp')}</span>
            <span class="contact-row__k">WhatsApp</span>
            <span class="contact-row__v" dir="ltr">${ctx.content.BRAND.whatsappDisplay}</span>
          </a>
          <div class="contact-row">
            <span class="contact-row__ico">${icon('pin')}</span>
            <span class="contact-row__k">${L({ en: 'Atelier', ar: 'الأتيليه' })}</span>
            <span class="contact-row__v">${L(ctx.content.BRAND.city)}</span>
          </div>
          <div class="contact-row">
            <span class="contact-row__ico">${icon('clock')}</span>
            <span class="contact-row__k">${L({ en: 'Hours', ar: 'المواعيد' })}</span>
            <span class="contact-row__v">${L({ en: 'Saturday to Thursday, 11:00 – 20:00', ar: 'السبت للخميس، 11:00 – 20:00' })}</span>
          </div>
        </div>
        <p class="small" style="margin-top:18px">${L({ en: 'The email address on this build is a placeholder. WhatsApp is the live channel.', ar: 'البريد الإلكتروني في النسخة دي نائب. واتساب هو القناة الفعلية.' })}</p>
      </div>
    </section>`,
    mount(root, helpers) {
      root.querySelector('#contact-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const msg = `Hello HECTOR ATELIER,\n\nName: ${f.get('name')}\nPhone: ${f.get('phone')}\n\n${f.get('message')}`;
        window.open(`https://wa.me/201029693315?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      });
    },
  };
}

export function faqPage(ctx) {
  return {
    title: 'FAQ — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">FAQ</div><h1 style="margin-top:14px">${L({ en: 'Questions, answered', ar: 'أسئلة وإجابات' })}</h1></div></div>
    <section class="section wrap" style="max-width:860px">
      ${ctx.content.FAQ.map((f) => `<details class="faq-item"><summary>${L(f.q)}<span>${icon('plus')}</span></summary><p>${L(f.a)}</p></details>`).join('')}
      <div style="margin-top:34px"><a class="btn" href="https://wa.me/201029693315" target="_blank" rel="noopener">${t('Chat on WhatsApp')}</a></div>
    </section>`,
    mount() {},
  };
}

export function policyPage(ctx, { key }) {
  const pol = ctx.content.POLICIES[key];
  if (!pol) return null;
  return {
    title: `${L(pol)} — HECTOR ATELIER`,
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${L({ en: 'Customer service', ar: 'خدمة العملاء' })}</div><h1 style="margin-top:14px">${L(pol)}</h1>
      <p class="lede" style="margin-top:14px">${L(pol.intro)}</p></div></div>
    <section class="section wrap prose">
      ${pol.sections.map((s) => `<h2>${L(s.h)}</h2><p>${L(s.p)}</p>`).join('')}
      <div class="panel" style="margin-top:34px">
        <p class="small" style="margin:0">${L({ en: 'Editable sample policy. The store owner replaces this text from the dashboard once the real terms are decided.', ar: 'سياسة تجريبية قابلة للتعديل. صاحب المتجر يستبدل النص من لوحة التحكم بعد ما الشروط الحقيقية تتحدد.' })}</p>
      </div>
    </section>`,
    mount() {},
  };
}

export function sizeGuidePage(ctx) {
  const g = ctx.content.SIZE_GUIDE;
  const table = (block) => `<div class="table-wrap"><table class="size-table">
    <thead><tr>${block.cols.map((c) => `<th>${L(c)}</th>`).join('')}</tr></thead>
    <tbody>${block.rows.map((r) => `<tr>${r.map((cell, i) => `<td${i === 0 ? ' style="font-weight:500"' : ''}>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
  const figure = (kind) => {
    const shapes = {
      chest: '<ellipse cx="50" cy="34" rx="26" ry="9" fill="none" stroke="currentColor"/><path d="M50 25v18" stroke="currentColor" stroke-dasharray="2 3"/><path d="M24 34c0 30 10 58 26 58s26-28 26-58" fill="none" stroke="currentColor" opacity=".35"/>',
      shoulder: '<path d="M22 40c8-10 18-14 28-14s20 4 28 14" fill="none" stroke="currentColor"/><path d="M22 40v34M78 40v34" stroke="currentColor" opacity=".35"/>',
      waist: '<ellipse cx="50" cy="52" rx="19" ry="7" fill="none" stroke="currentColor"/><path d="M50 45v14" stroke="currentColor" stroke-dasharray="2 3"/>',
      inseam: '<path d="M38 30v60M62 30v60" stroke="currentColor"/><path d="M38 62h24" stroke="currentColor" stroke-dasharray="2 3"/>',
    };
    return `<svg viewBox="0 0 100 100" fill="none" stroke-width="1.2" aria-hidden="true">${shapes[kind] || ''}</svg>`;
  };
  const keys = ['chest', 'shoulder', 'waist', 'inseam'];
  return {
    title: 'Size Guide — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Size guide')}</div><h1 style="margin-top:14px">${L({ en: 'Find your measurement', ar: 'اعرف مقاسك' })}</h1>
      <p class="lede" style="margin-top:14px">${L(g.note)}</p></div></div>
    <section class="section wrap">
      <h2 style="font-size:26px;margin-bottom:16px">${L(g.apparel.label)}</h2>${table(g.apparel)}
      <h2 style="font-size:26px;margin:44px 0 16px">${L(g.bottoms.label)}</h2>${table(g.bottoms)}
      <div id="waist-inches" style="scroll-margin-top:120px"><h3 style="margin:24px 0 6px">${L({en:'Waist sizes in inches',ar:'مقاسات الوسط بالبوصة'})}</h3><p class="lede">${L({en:'For bottoms marked 28 to 38, read the number as a nominal waist in inches. Measure around your waist where you wear the waistband. Fit and actual cut can vary by piece.',ar:'في البناطيل اللي مقاسها من 28 إلى 38، الرقم هو مقاس الوسط الاسمي بالبوصة. قيس حوالين وسطك عند مكان الحزام. القصة والمقاس الفعلي ممكن يختلفوا من قطعة للتانية.'})}</p></div>
      <h2 style="font-size:26px;margin:44px 0 16px">${L(g.shoes.label)}</h2>${table(g.shoes)}
    </section>
    <section class="section wrap" style="padding-top:0">
      <h2 style="font-size:26px;margin-bottom:20px">${L({ en: 'How to measure', ar: 'إزاي تقيس' })}</h2>
      <div class="measure-illus">
        ${g.howto.map((h, i) => `<figure>${figure(keys[i])}<figcaption><strong>${L(h.t)}</strong><br>${L(h.d)}</figcaption></figure>`).join('')}
      </div>
    </section>
    <section class="section wrap" style="padding-top:0">
      <h2 style="font-size:26px;margin-bottom:20px">${L({ en: 'The five fits', ar: 'القصات الخمسة' })}</h2>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">
        ${g.fits.map((f) => `<div class="panel"><h4 class="label">${L(f)}</h4><p class="small" style="margin-top:8px">${L(f.d)}</p></div>`).join('')}
      </div>
    </section>`,
    mount() {},
  };
}

/* --------------------------------------------------------------- wishlist */
export function wishlistPage(ctx) {
  const items = state.wishlist.map((id) => ctx.byId[id]).filter(Boolean);
  return {
    title: 'Wishlist — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Wishlist')}</div><h1 style="margin-top:14px">${t('Wishlist')}</h1></div></div>
    <section class="section wrap">${items.length
      ? `<div class="product-grid">${items.map((p) => productCard(p)).join('')}</div>`
      : emptyState(L({ en: 'Nothing saved yet', ar: 'لسه مفيش حاجة محفوظة' }), L({ en: 'Tap the heart on any piece to keep it here. Saved on this device.', ar: 'دوس على القلب في أي قطعة تحفظها هنا. محفوظة على الجهاز ده.' }), `<a class="btn" href="/shop">${t('Shop all')}</a>`)}</section>`,
    mount(root, helpers) { helpers.enableTilt(root); },
  };
}

/* ----------------------------------------------------------------- search */
export function searchPage(ctx) {
  return {
    title: 'Search — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Search')}</div><h1 style="margin-top:14px">${L({ en: 'Search the atelier', ar: 'ابحث في الأتيليه' })}</h1></div></div>
    <section class="section wrap" style="padding-block-start:26px">
      <form class="search-overlay__form" id="page-search" style="border-color:var(--line)">
        ${icon('search')}
        <input type="search" id="page-search-input" placeholder="${t('Search products, categories, colours')}" aria-label="${t('Search')}">
      </form>
      <div id="search-page-results" style="margin-top:34px"></div>
      <div id="search-page-suggest" style="margin-top:24px"></div>
    </section>`,
    mount(root, helpers) { helpers.searchPage(root, ctx); },
  };
}

/* ------------------------------------------------------------------- quiz */
export function quizPage(ctx) {
  const q = ctx.content.QUIZ;
  return {
    title: 'Find your style — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Find your style')}</div><h1 style="margin-top:14px">${L({ en: 'Six questions. One wardrobe.', ar: 'ست أسئلة. خزانة واحدة.' })}</h1>
      <p class="lede" style="margin-top:14px">${L({ en: 'Answer honestly and we will pull the pieces that fit how you actually dress.', ar: 'جاوب بصراحة وهنجيب القطع اللي تناسب لبسك فعلًا.' })}</p></div></div>
    <section class="section wrap" style="max-width:880px">
      <div id="quiz-root">
        <div class="quiz-card">
          <div class="quiz-progress">${q.map((_, i) => `<i data-p="${i}"></i>`).join('')}</div>
          <div id="quiz-body"></div>
        </div>
      </div>
    </section>`,
    mount(root, helpers) { helpers.quiz(root, ctx); },
  };
}

/* ---------------------------------------------------------------- members */
export function membersPage(ctx) {
  const m = state.member;
  const tiers = ctx.content.MEMBERS.tiers;
  const tier = m ? (tiers.filter((x) => memberPoints() >= x.points).pop() || tiers[0]) : null;
  return {
    title: 'HECTOR Members Club — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Members club')}</div><h1 style="margin-top:14px">HECTOR MEMBERS CLUB</h1>
      <p class="lede" style="margin-top:14px">${L({ en: 'Points on confirmed orders, early access to drops, and a birthday offer.', ar: 'نقاط على الطلبات المؤكدة، وصول مبكر للإصدارات، وعرض عيد ميلاد.' })}</p></div></div>
    <section class="section wrap">
      <p class="small" style="margin-bottom:22px">${(() => {
        const cfg = ctx.content.MEMBERS;
        const pct = cfg.earnPer100 * cfg.redeemValue;
        return L({
          en: `Every ${Math.round(100 / cfg.earnPer100)} EGP on a confirmed order earns 1 point, and each point is worth ${cfg.redeemValue} EGP, so ${pct}% comes back.`,
          ar: `كل ${Math.round(100 / cfg.earnPer100)} ج.م في طلب مؤكد بتكسب نقطة، وكل نقطة بتساوي ${cfg.redeemValue} ج.م، يعني ${pct}% رجوع.`,
        });
      })()}</p>
      <h2 class="sr-only">${L({ en: 'Membership levels', ar: 'مستويات العضوية' })}</h2>
      <div class="grid" style="grid-template-columns:repeat(3,1fr)">
        ${tiers.map((x) => `<div class="tier ${tier && tier.k === x.k ? 'is-on' : ''}">
          <div class="eyebrow">${x.points}+ ${t('Points')}</div>
          <h3>${L(x)}</h3>
          <p class="small">${L(x.perks)}</p>
        </div>`).join('')}
      </div>
    </section>
    <section class="section wrap" style="padding-top:0;max-width:720px">
      ${m ? `<div class="panel">
        <div class="eyebrow">${t('Your points')}</div>
        <div style="font-family:var(--serif);font-size:56px;line-height:1;margin:10px 0">${m.points || 0}</div>
        <p class="small">${L({ en: 'Level', ar: 'المستوى' })}: ${L(tier)} · ${L({ en: 'Member since', ar: 'عضو من' })} ${fmtDate(m.joinedAt)}</p>
        <p class="small" style="margin-top:14px">${L(ctx.content.MEMBERS.note)}</p>
        <a class="link-arrow" href="/referral" style="margin-top:14px">${L({ en: 'Share your code', ar: 'شارك كودك' })} ${icon('arrow')}</a>
        ${(m.ledger || []).length ? `<div style="margin-top:18px">${m.ledger.map((l) => `<div style="display:flex;justify-content:space-between;padding-block:8px;border-block-end:1px solid var(--line)"><span class="small">${esc(l.reason)}</span><span class="small num">+${l.points}</span></div>`).join('')}</div>` : ''}
      </div>` : `<form class="panel" id="member-form" style="display:grid;gap:14px">
        <h3>${t('Join the club')}</h3>
        <div class="field"><label>${t('Full name')}</label><input name="name" required></div>
        <div class="field"><label>${t('Phone number')}</label><input name="phone" inputmode="tel" required></div>
        <div class="field"><label>${L({ en: 'Birthday', ar: 'عيد الميلاد' })} (${t('optional')})</label><input type="date" name="birthday"></div>
        <button class="btn" type="submit">${t('Join the club')}</button>
        <p class="small">${L({ en: 'Stored on this device only. Points are recorded for orders the store confirms, never for a WhatsApp message alone.', ar: 'بيتخزن على الجهاز ده بس. النقاط بتتسجل للطلبات اللي المتجر يأكدها، مش لمجرد رسالة واتساب.' })}</p>
      </form>`}
    </section>`,
    mount(root, helpers) {
      const f = root.querySelector('#member-form');
      if (f) f.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(f);
        joinMember({ name: fd.get('name'), phone: fd.get('phone'), birthday: fd.get('birthday') || null });
        helpers.toast(L({ en: 'Welcome to the club', ar: 'أهلًا بيك في النادي' }));
        helpers.rerender();
      });
    },
  };
}

/* ------------------------------------------------------------------ drops */
export function dropsPage(ctx) {
  return {
    title: 'Exclusive Drops — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Exclusive drops')}</div><h1 style="margin-top:14px">${L({ en: 'Scheduled releases', ar: 'إصدارات مجدولة' })}</h1>
      <p class="lede" style="margin-top:14px">${L({ en: 'Real launch dates, counted down. Notify me holds your number on this device until the drop opens.', ar: 'مواعيد إطلاق حقيقية بالعد التنازلي. "بلّغني" بيسجل رقمك على الجهاز لحد ما الإصدار يفتح.' })}</p></div></div>
    <section class="section wrap">
      ${ctx.content.DROPS.map((d, i) => `<div class="two-col" style="margin-bottom:clamp(40px,6vw,80px)">
        <div class="split__media wm"><img src="/assets/img/e/drops-${i + 1}.webp" alt="${L(d)}"></div>
        <div>
          <div class="eyebrow">${L({ en: 'Drop', ar: 'إصدار' })} 0${i + 1}</div>
          <h2 style="margin:12px 0 10px">${L(d)}</h2>
          <p class="lede">${L(d.note)}</p>
          <div class="countdown" data-countdown="${d.date}" style="margin-top:24px"></div>
          <p class="small" style="margin-top:10px">${L({ en: 'Release', ar: 'الإطلاق' })}: ${new Date(d.date).toLocaleString(state.lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' })}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px">
            <button class="btn" data-notify="${d.key}">${t('Notify me')}</button>
            <a class="btn btn--ghost" href="/shop">${t('Shop all')}</a>
          </div>
          <div style="margin-top:22px">
            ${d.items.map((slug) => ctx.bySlug[slug]).filter(Boolean).map((p) => `<a href="/product/${p.slug}" style="display:flex;gap:12px;align-items:center;padding-block:8px;border-block-end:1px solid var(--line)">
              <img src="${p.img.sm}" alt="" style="width:44px;aspect-ratio:4/5;object-fit:cover"><span style="flex:1;font-size:13px">${pName(p)}</span><span class="small">${money(p.price)}</span></a>`).join('')}
          </div>
        </div>
      </div>`).join('')}
    </section>`,
    mount(root, helpers) {
      helpers.countdowns(root);
      root.querySelectorAll('[data-notify]').forEach((b) => b.addEventListener('click', () => {
        addAlert({ type: 'drop', key: b.dataset.notify });
        helpers.toast(t('You will be notified on this device'));
      }));
    },
  };
}

/* ------------------------------------------------------------------- gift */
export function giftPage(ctx) {
  const cards = ctx.giftCards;
  return {
    title: 'Gift — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Gift cards')}</div><h1 style="margin-top:14px">${L({ en: 'The gift, considered', ar: 'الهدية، باهتمام' })}</h1>
      <p class="lede" style="margin-top:14px">${L({ en: 'A gift card in the value you choose, or a wrapped order with a written message. Gift orders can hide prices from the receipt.', ar: 'بطاقة هدايا بالقيمة اللي تختارها، أو طلب مغلف مع رسالة مكتوبة. طلبات الهدايا ممكن تخفي الأسعار من الفاتورة.' })}</p></div></div>
    <section class="section wrap">
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
        ${cards.map((c) => `<div class="panel" style="display:grid;gap:10px">
          <div class="wm" style="aspect-ratio:16/9;background:linear-gradient(135deg,#141414,#2b2b2b);display:grid;place-items:center;color:var(--beige)">${monogram(40)}</div>
          <div class="eyebrow">${t('Gift cards')}</div>
          <h3 style="font-size:24px">${money(c.price)}</h3>
          <p class="small">${L({ en: 'Delivered as a code on WhatsApp after purchase confirmation.', ar: 'بيتبعت كود على واتساب بعد تأكيد الشراء.' })}</p>
          <button class="btn btn--ghost" data-gift="${c.id}">${t('Add to bag')}</button>
        </div>`).join('')}
      </div>
      <div class="two-col" style="margin-top:clamp(40px,6vw,70px)">
        <div class="prose">
          <h2>${t('Gift wrapping')}</h2>
          <p>${L({ en: 'Choose "This is a gift" at checkout to add a message, request wrapping, and hide prices from the enclosed slip. Wrapping is offered at no charge in this build; the store confirms what is actually available.', ar: 'اختار "الطلب هدية" في صفحة الطلب لإضافة رسالة، وطلب تغليف، وإخفاء الأسعار من الفاتورة. التغليف مجاني في النسخة دي؛ المتجر بيأكد المتاح فعلًا.' })}</p>
        </div>
        <div class="panel">
          <h4 class="label">${t('Gift message')}</h4>
          <textarea id="gift-msg-preview" placeholder="${L({ en: 'Write the card message', ar: 'اكتب رسالة الكارت' })}" style="width:100%;min-height:110px;border:1px solid var(--line);margin-top:10px;padding:12px;background:#fff"></textarea>
          <p class="small" style="margin-top:10px">${L({ en: 'The message is saved with your order and included in the WhatsApp message.', ar: 'الرسالة بتتحفظ مع طلبك وبتتضمن في رسالة الواتساب.' })}</p>
        </div>
      </div>
    </section>`,
    mount(root, helpers) {
      root.querySelectorAll('[data-gift]').forEach((b) => b.addEventListener('click', () => {
        const card = ctx.giftCards.find((c) => c.id === b.dataset.gift);
        addToCart(card, { size: 'Gift card', color: 'beige' });
        helpers.toast(t('Added to bag'));
        helpers.openCart();
      }));
      const ta = root.querySelector('#gift-msg-preview');
      if (ta) ta.addEventListener('input', () => { state.gift.message = ta.value; });
    },
  };
}

/* ----------------------------------------------------------------- bundle */
export function bundlePage(ctx) {
  const slots = [
    { k: 'tshirts', label: { en: 'Top layer', ar: 'الطبقة العليا' } },
    { k: 'pants', label: { en: 'Bottom', ar: 'الأسفل' } },
    { k: 'sneakers', label: { en: 'Footwear', ar: 'الحذاء' } },
    { k: 'accessories', label: { en: 'Accessory', ar: 'إكسسوار' } },
  ];
  return {
    title: 'Build your outfit — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Build your own outfit')}</div><h1 style="margin-top:14px">${L({ en: 'Four slots. One silhouette.', ar: 'أربع خانات. شكل واحد.' })}</h1>
      <p class="lede" style="margin-top:14px">${L({ en: 'Pick a piece for each slot and watch the total build. No bundle discount is applied unless the store configures one.', ar: 'اختار قطعة لكل خانة وشوف الإجمالي بيتكوّن. مفيش خصم باقة بيتطبق إلا لو المتجر فعّله.' })}</p></div></div>
    <section class="section wrap">
      <div class="two-col" style="align-items:start">
        <div id="bundle-slots" style="display:grid;gap:14px">
          ${slots.map((s) => `<div class="panel" data-slot="${s.k}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
              <div><div class="eyebrow">${L(s.label)}</div><div data-slot-name class="small" style="margin-top:6px">${L({ en: 'Nothing chosen', ar: 'مفيش اختيار' })}</div></div>
              <select class="select" data-slot-select="${s.k}">
                <option value="">${L({ en: 'Choose', ar: 'اختار' })}</option>
                ${ctx.products.filter((p) => s.k==='tshirts' ? p.cat==='shirts' && p.sub.key==='tees' : p.cat===s.k).map((p) => `<option value="${p.id}">${p.name.ar} — ${p.name.en} — ${money(p.price)}</option>`).join('')}
              </select>
            </div>
            <div data-slot-preview style="margin-top:12px"></div>
          </div>`).join('')}
        </div>
        <div class="summary-card">
          <h4>${L({ en: 'Live preview', ar: 'معاينة مباشرة' })}</h4>
          <div id="bundle-preview" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;min-height:120px"></div>
          <div class="totals" style="margin-top:16px">
            <div><span>${t('Outfit total')}</span><span id="bundle-total">${money(0)}</span></div>
          </div>
          <button class="btn btn--block" id="bundle-add">${t('Add outfit to bag')}</button>
          <p class="small" style="margin-top:12px">${L({ en: 'Sizes default to the middle of the range. Change them in the bag or on each product page.', ar: 'المقاسات بتتحدد على الوسط افتراضيًا. غيّرها من السلة أو من صفحة المنتج.' })}</p>
        </div>
      </div>
    </section>`,
    mount(root, helpers) { helpers.bundle(root, ctx); },
  };
}

/* ---------------------------------------------------------------- account */
export function accountPage(ctx) {
  const orders = state.orders;
  return {
    title: 'Account — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Account')}</div><h1 style="margin-top:14px">${L({ en: 'Your account', ar: 'حسابك' })}</h1>
      <p class="lede" style="margin-top:14px">${L({ en: 'This build keeps your profile, addresses and orders on this device. There is no sign-in server yet.', ar: 'النسخة دي بتحفظ بياناتك وعناوينك وطلباتك على الجهاز. مفيش سيرفر تسجيل دخول لحد الآن.' })}</p></div></div>
    <section class="section wrap">
      <div class="two-col" style="align-items:start">
        <div style="display:grid;gap:18px">
          <div class="panel">
            <h4 class="label">${t('Saved details')}</h4>
            <form id="account-form" style="display:grid;gap:12px;margin-top:12px">
              <div class="field"><label>${t('Full name')}</label><input name="name" value="${esc(state.account?.name || '')}"></div>
              <div class="field"><label>${t('Phone number')}</label><input name="phone" value="${esc(state.account?.phone || '')}" inputmode="tel"></div>
              <div class="field"><label>${t('Saved addresses')}</label><input name="address" value="${esc(state.account?.address || '')}"></div>
              <div class="field"><label>${t('Governorate')}</label><input name="gov" value="${esc(state.account?.gov || '')}"></div>
              <button class="btn" type="submit">${t('Save details')}</button>
            </form>
          </div>
          <div class="panel">
            <h4 class="label">${t('Notifications')}</h4>
            <div class="checks" style="margin-top:12px">
              ${[['drops', 'Exclusive drops'], ['restock', 'Back in stock'], ['orders', 'Order updates'], ['offers', 'Offers']].map(([k, label]) => `<label class="check"><input type="checkbox" data-notif="${k}" ${state.prefs.notifications[k] ? 'checked' : ''}> <span>${t(label)}</span></label>`).join('')}
            </div>
            <hr class="rule" style="margin-block:16px">
            <label class="check"><input type="checkbox" data-pref="personalisation" ${state.prefs.personalisation ? 'checked' : ''}> <span>${t('Enable personalisation')}</span></label>
            <p class="small" style="margin-top:8px">${L({ en: 'Personalisation uses what you view on this device to order recommendations. Turn it off and recommendations become generic.', ar: 'التخصيص بيستخدم اللي بتشوفه على الجهاز لترتيب المقترحات. لو قفلته، المقترحات بتبقى عامة.' })}</p>
          </div>
        </div>
        <div style="display:grid;gap:18px">
          <div class="panel">
            <h4 class="label">${t('My orders')}</h4>
            ${orders.length ? orders.map((o) => `<a href="/track?ref=${o.ref}" style="display:flex;justify-content:space-between;gap:12px;padding-block:12px;border-block-end:1px solid var(--line)">
              <span><span style="display:block;font-size:13px">${o.ref}</span><span class="small">${fmtDate(o.createdAt)} · ${o.lines.length} ${t('Items')}</span></span>
              <span class="small" style="text-align:end">${money(o.total)}<br>${t(o.status === 'pending' ? 'Pending confirmation' : 'Confirmed')}</span>
            </a>`).join('') : `<p class="small" style="margin-top:10px">${L({ en: 'No orders on this device yet.', ar: 'مفيش طلبات على الجهاز ده لسه.' })}</p>`}
          </div>
          <div class="panel">
            <h4 class="label">${t('Wishlist')}</h4>
            <p class="small" style="margin-top:8px">${state.wishlist.length} ${L({ en: 'saved pieces', ar: 'قطعة محفوظة' })}</p>
            <a class="link-arrow" href="/wishlist" style="margin-top:12px">${t('Wishlist')} ${icon('arrow')}</a>
          </div>
          <div class="panel">
            <h4 class="label">${t('Members club')}</h4>
            <p class="small" style="margin-top:8px">${state.member ? `${t('Points')}: ${state.member.points || 0}` : L({ en: 'Not a member yet.', ar: 'لسه مش عضو.' })}</p>
            <a class="link-arrow" href="/members" style="margin-top:12px">${t('Members club')} ${icon('arrow')}</a>
          </div>
          <div class="panel">
            <h4 class="label">${L({ en: 'Refer a friend', ar: 'رشّح صاحبك' })}</h4>
            <p class="small" style="margin-top:8px">${referralCode() ? `<span dir="ltr" style="letter-spacing:.12em;unicode-bidi:isolate">${esc(referralCode())}</span>` : L({ en: 'Your code comes with membership.', ar: 'الكود بييجي مع العضوية.' })}</p>
            <a class="link-arrow" href="/referral" style="margin-top:12px">${L({ en: 'Share the experience', ar: 'شارك التجربة' })} ${icon('arrow')}</a>
          </div>
          <div class="panel">
            <h4 class="label">${t('Notifications')}</h4>
            <p class="small" style="margin-top:8px">${state.alerts.length} ${L({ en: 'saved requests', ar: 'طلب محفوظ' })}</p>
            <a class="link-arrow" href="/notifications" style="margin-top:12px">${L({ en: 'Notification centre', ar: 'مركز التنبيهات' })} ${icon('arrow')}</a>
          </div>
        </div>
      </div>
    </section>`,
    mount(root, helpers) {
      root.querySelector('#account-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        state.account = { name: f.get('name'), phone: f.get('phone'), address: f.get('address'), gov: f.get('gov') };
        helpers.persist();
        helpers.toast(t('Saved details'));
      });
      root.querySelectorAll('[data-notif]').forEach((c) => c.addEventListener('change', () => {
        state.prefs.notifications[c.dataset.notif] = c.checked; helpers.persist();
      }));
      root.querySelectorAll('[data-pref]').forEach((c) => c.addEventListener('change', () => {
        state.prefs[c.dataset.pref] = c.checked; helpers.persist();
      }));
    },
  };
}

/* ---------------------------------------------------------------- referral */
export function referralPage(ctx) {
  const cfg = ctx.content.REFERRAL;
  const m = state.member;
  const code = referralCode();
  const history = (m?.ledger || []).filter((l) => l.kind === 'referral');
  const codeBlock = code
    ? `<div class="eyebrow">${L({ en: 'Your code', ar: 'كودك' })}</div>
       <div id="ref-code" dir="ltr" style="font-family:var(--sans);font-size:clamp(30px,7vw,46px);letter-spacing:.16em;margin:14px 0 6px;text-align:center;unicode-bidi:isolate">${esc(code)}</div>
       <p class="small" style="text-align:center">${L({ en: 'Say it, send it, or let them type it at checkout.', ar: 'قولّه، ابعته، أو خليهم يكتبوه وقت الطلب.' })}</p>
       <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">
         <button class="btn" id="ref-copy">${L({ en: 'Copy code', ar: 'انسخ الكود' })}</button>
         <a class="btn btn--ghost" id="ref-share" href="#" target="_blank" rel="noopener">${icon('whatsapp')} ${L({ en: 'Share on WhatsApp', ar: 'شارك على واتساب' })}</a>
       </div>
       <div style="margin-top:24px;padding-top:18px;border-block-start:1px solid var(--line)">
         <div class="eyebrow">${L({ en: 'Your reward', ar: 'المكافأة' })}</div>
         <p class="small" style="margin-top:8px">${L(cfg.rewardNote)}</p>
         ${cfg.rewardPoints > 0 ? `<p class="small" style="margin-top:6px">${L({
           en: `That is ${cfg.rewardPoints} points, worth ${cfg.rewardPoints * ctx.content.MEMBERS.redeemValue} EGP.`,
           ar: `يعني ${cfg.rewardPoints} نقطة، بقيمة ${cfg.rewardPoints * ctx.content.MEMBERS.redeemValue} ج.م.`,
         })}</p>` : ''}
         <p class="small" style="margin-top:8px">${L({ en: 'Points on your account', ar: 'نقاطك' })}: <strong class="num">${m.points || 0}</strong></p>
       </div>`
    : `<div class="eyebrow">${L({ en: 'Members only', ar: 'للأعضاء بس' })}</div>
       <h2 style="margin:12px 0 10px">${L({ en: 'A code comes with membership', ar: 'الكود بييجي مع العضوية' })}</h2>
       <p class="small">${L({ en: 'The code is created when you join the club. Join with the same number you order with, then come back here.', ar: 'الكود بيتعمل لما تسجّل في النادي. سجّل بنفس الرقم اللي بتطلب بيه، وارجع هنا.' })}</p>
       <a class="btn" href="/members" style="margin-top:18px">${t('Join the club')}</a>`;
  return {
    title: 'Share the HECTOR experience — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${L(cfg.name)}</div><h1 style="margin-top:14px">${L({ en: 'Bring someone in', ar: 'خد حد معاك' })}</h1>
      <p class="lede" style="margin-top:14px">${L({ en: `One code of your own. Your friend gets ${cfg.friendDiscount}% off their first order once the store confirms it.`, ar: `كود واحد خاص بيك. صاحبك بياخد خصم ${cfg.friendDiscount}% على أول طلب بعد ما المتجر يأكده.` })}</p></div></div>
    <section class="section wrap">
      <div class="two-col" style="align-items:start">
        <div class="panel">${codeBlock}</div>
        <div style="display:grid;gap:18px">
          <div class="panel">
            <h2 class="label">${L({ en: 'How it works', ar: 'بتشتغل إزاي' })}</h2>
            <ol class="small" style="margin-top:12px;display:grid;gap:10px;padding-inline-start:22px;list-style:decimal">
              ${cfg.rules.map((r) => `<li>${L(r)}</li>`).join('')}
            </ol>
          </div>
          <div class="panel">
            <h2 class="label">${L({ en: 'Referral history', ar: 'سجل الإحالات' })}</h2>
            ${history.length
              ? history.map((l) => `<div style="display:flex;justify-content:space-between;gap:12px;padding-block:10px;border-block-end:1px solid var(--line)"><span class="small">${esc(l.reason)}<br><span class="small" style="opacity:.7">${fmtDate(l.at)}</span></span><span class="small num">+${l.points}</span></div>`).join('')
              : `<p class="small" style="margin-top:10px">${L({ en: 'Nothing recorded on this device. The discount is applied by the store on your friend\u2019s confirmed order, and this build does not report it back here.', ar: 'مفيش حاجة متسجلة على الجهاز ده. الخصم بيتطبق في المتجر على طلب صاحبك المؤكد، والنسخة دي مبترجعش تقرير هنا.' })}</p>`}
            <p class="small" style="margin-top:14px">${L({ en: 'This build has no account server, so the code and this history live on your device. The store holds the matching record from your orders.', ar: 'النسخة دي مفيهاش سيرفر حسابات، فالكود والسجل محفوظين على جهازك. المتجر عنده السجل المقابل من طلباتك.' })}</p>
          </div>
        </div>
      </div>
    </section>`,
    mount(root, helpers) {
      if (!code) return;
      const share = root.querySelector('#ref-share');
      if (share) {
        const text = L({ en: `I order from HECTOR ATELIER. My code ${code} takes ${cfg.friendDiscount}% off your first order.`, ar: `أنا بطلب من HECTOR ATELIER. كودي ${code} بيديك خصم ${cfg.friendDiscount}% على أول طلب.` });
        share.href = `https://wa.me/?text=${encodeURIComponent(`${text}\n${location.origin}/members`)}`;
      }
      root.querySelector('#ref-copy')?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(code); helpers.toast(t('Copied')); }
        catch {
          const ta = document.createElement('textarea');
          ta.value = code; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); helpers.toast(t('Copied')); } catch { helpers.toast(code); }
          ta.remove();
        }
      });
    },
  };
}

/* ----------------------------------------------------------- notifications */
export function notificationsPage(ctx) {
  const prefs = state.prefs.notifications;
  const rows = [['drops', 'New collection launches', 'وصول المجموعات الجديدة'], ['restock', 'Back in stock', 'رجوع المقاس للمخزون'], ['orders', 'Order status updates', 'تحديثات حالة الطلب'], ['offers', 'Promotions and offers', 'العروض والخصومات']];
  const alerts = state.alerts;
  return {
    title: 'Notification centre — HECTOR ATELIER',
    html: `<div class="page-hero"><div class="wrap"><div class="eyebrow">${t('Notifications')}</div><h1 style="margin-top:14px">${L({ en: 'Notification centre', ar: 'مركز التنبيهات' })}</h1>
      <p class="lede" style="margin-top:14px">${L({ en: 'You choose what reaches you. Nothing is sent without your consent, and marketing is off until you turn it on.', ar: 'انت اللي بتحدد اللي يوصلك. مفيش حاجة بتتبعت من غير موافقتك، والعروض مقفولة لحد ما تفتحها.' })}</p></div></div>
    <section class="section wrap">
      <div class="two-col" style="align-items:start">
        <div class="panel">
          <h2 class="label">${L({ en: 'What you receive', ar: 'بتستقبل إيه' })}</h2>
          <div class="checks" style="margin-top:14px">
            ${rows.map(([k, en, ar]) => `<label class="check"><input type="checkbox" data-notif="${k}" ${prefs[k] ? 'checked' : ''}> <span>${L({ en, ar })}</span></label>`).join('')}
          </div>
          <p class="small" style="margin-top:14px">${L({ en: 'Order updates always reach you on the number you ordered with. The switches above cover everything else.', ar: 'تحديثات الطلب بتوصلك دايمًا على الرقم اللي طلبت بيه. المفاتيح اللي فوق للباقي.' })}</p>
        </div>
        <div class="panel">
          <h2 class="label">${L({ en: 'Your requests', ar: 'طلباتك' })}</h2>
          ${alerts.length
            ? alerts.map((a) => {
              const p = a.slug ? ctx.bySlug[a.slug] : null;
              const label = p ? pName(p) : a.type === 'drop' ? L({ en: 'Drop alert', ar: 'تنبيه إصدار' }) : a.sku || '';
              return `<div style="padding-block:10px;border-block-end:1px solid var(--line)"><div style="font-size:13px">${esc(label)}</div><div class="small">${a.size ? `${L({ en: 'Size', ar: 'المقاس' })} ${esc(a.size)} · ` : ''}${fmtDate(a.at)}</div></div>`;
            }).join('')
            : `<p class="small" style="margin-top:10px">${L({ en: 'No requests saved on this device.', ar: 'مفيش طلبات محفوظة على الجهاز ده.' })}</p>`}
          <p class="small" style="margin-top:14px">${L({ en: 'A request is a note to the atelier on WhatsApp, held on this device. There is no automatic sender in this build, so a request is a promise to look, not a queued message.', ar: 'الطلب ده ملاحظة للأتيليه على واتساب، محفوظة على الجهاز. النسخة دي مفيهاش إرسال تلقائي، فالطلب وعد بالمتابعة مش رسالة في الطابور.' })}</p>
          <a class="link-arrow" href="/account" style="margin-top:14px">${t('Account')} ${icon('arrow')}</a>
        </div>
      </div>
    </section>`,
    mount(root, helpers) {
      root.querySelectorAll('[data-notif]').forEach((c) => c.addEventListener('change', () => {
        state.prefs.notifications[c.dataset.notif] = c.checked;
        helpers.persist();
        helpers.toast(t('Saved'));
      }));
    },
  };
}

/* -------------------------------------------------------------------- 404 */
export function notFoundPage() {
  return {
    title: 'Not found — HECTOR ATELIER',
    html: `<section class="section wrap" style="min-height:70vh;display:grid;place-items:center;text-align:center">
      <div>
        ${monogram(72)}
        <h1 style="margin-top:20px;font-size:clamp(40px,8vw,96px)">404</h1>
        <p class="lede" style="margin:14px auto 24px">${L({ en: 'This page has left the atelier.', ar: 'الصفحة دي سابت الأتيليه.' })}</p>
        <a class="btn" href="/">${t('Go home')}</a>
      </div>
    </section>`,
    mount() {},
  };
}
