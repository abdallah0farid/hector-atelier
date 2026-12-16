// Page-specific behaviour: filters, product detail, checkout, tracking, quiz,
// bundle builder, countdowns, rail navigation.
import * as S from './store.mjs';
import { icon, monogram, productCard, t, L, stars, pName } from './components.mjs';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const egPhone = (v) => /^(\+?20)?0?1[0125]\d{8}$/.test(String(v).replace(/[\s-]/g, ''));

export function handlers(ctx, ui) {
  const { toast, openCart, closeCart, rerender } = ui;

  /* --------------------------------------------------------- rail arrows */
  function railNav(root) {
    root.querySelectorAll('.rail-head').forEach((head) => {
      const rail = head.parentElement.querySelector('.rail');
      if (!rail) return;
      head.querySelectorAll('[data-rail-next]').forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: rail.clientWidth * 0.8, behavior: 'smooth' })));
      head.querySelectorAll('[data-rail-prev]').forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: -rail.clientWidth * 0.8, behavior: 'smooth' })));
    });
  }

  /* ------------------------------------------------------------ hero tilt */
  function heroTilt(brand, hero) {
    if (!brand || !hero) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    hero.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      brand.style.transform = `rotateY(${nx * 5}deg) rotateX(${-ny * 3}deg) translateZ(0)`;
    });
    hero.addEventListener('pointerleave', () => { brand.style.transform = ''; });
  }

  function tiltStage(el) {
    if (window.matchMedia('(max-width: 860px)').matches) return;
    el.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)';
    el.parentElement.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${px * 16}deg) scale(1.02)`;
    });
    el.parentElement.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }

  /* -------------------------------------------------------- shop filters */
  function shopFilters(root, c, base) {
    const grid = root.querySelector('#grid');
    const state_ = { sizes: new Set(), colors: new Set(), fits: new Set(), max: null, sort: 'featured' };
    const countEl = root.querySelector('#result-count');
    const none = root.querySelector('#no-results');

    const apply = () => {
      let list = [...base];
      if (state_.sizes.size) list = list.filter((p) => p.sizes.some((s) => s.stock > 0 && state_.sizes.has(s.label)));
      if (state_.colors.size) list = list.filter((p) => p.colors.some((c2) => state_.colors.has(c2.key)));
      if (state_.fits.size) list = list.filter((p) => state_.fits.has(p.fit.en));
      if (state_.max) list = list.filter((p) => p.price <= state_.max);
      if (state_.sort === 'low') list.sort((a, b) => a.price - b.price);
      if (state_.sort === 'high') list.sort((a, b) => b.price - a.price);
      if (state_.sort === 'newest') list.sort((a, b) => (b.tags.includes('new') ? 1 : 0) - (a.tags.includes('new') ? 1 : 0));
      if (state_.sort === 'best') list.sort((a, b) => (b.tags.includes('bestseller') ? 1 : 0) - (a.tags.includes('bestseller') ? 1 : 0));
      if (state_.sort === 'discount') list.sort((a, b) => (b.compareAt - b.price) - (a.compareAt - a.price));
      grid.innerHTML = list.map((p) => productCard(p)).join('');
      countEl.textContent = `${list.length} ${t('products')}`;
      none.hidden = list.length > 0;
      ui.enableTilt(root);
    };

    root.querySelectorAll('[data-filter="size"]').forEach((c2) => c2.addEventListener('change', () => {
      c2.checked ? state_.sizes.add(c2.value) : state_.sizes.delete(c2.value); apply();
    }));
    root.querySelectorAll('[data-filter="fit"]').forEach((c2) => c2.addEventListener('change', () => {
      c2.checked ? state_.fits.add(c2.value) : state_.fits.delete(c2.value); apply();
    }));
    root.querySelectorAll('[data-filter="color"]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.value;
      if (state_.colors.has(k)) { state_.colors.delete(k); b.classList.remove('is-on'); }
      else { state_.colors.add(k); b.classList.add('is-on'); }
      b.setAttribute('aria-pressed', String(state_.colors.has(k)));
      apply();
    }));
    const range = root.querySelector('#price-max');
    if (range) range.addEventListener('input', () => {
      state_.max = Number(range.value);
      root.querySelector('#price-out').textContent = S.money(state_.max);
      apply();
    });
    root.querySelector('#sort')?.addEventListener('change', (e) => { state_.sort = e.target.value; apply(); });
    const toggle = root.querySelector('#toggle-filters');
    toggle?.addEventListener('click', () => {
      const panel = root.querySelector('#filters');
      const open = panel.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      if (open) ui.reveal(panel);
    });
    const clearAll = () => {
      state_.sizes.clear(); state_.colors.clear(); state_.fits.clear(); state_.max = null;
      root.querySelectorAll('[data-filter="size"],[data-filter="fit"]').forEach((i) => { i.checked = false; });
      root.querySelectorAll('[data-filter="color"]').forEach((b) => { b.classList.remove('is-on'); b.setAttribute('aria-pressed','false'); });
      if (range) { range.value = range.max; root.querySelector('#price-out').textContent = S.money(Number(range.max)); }
      state_.sort = 'featured';
      const sort = root.querySelector('#sort');
      if (sort) sort.value = state_.sort;
      apply();
    };
    root.querySelector('#clear-filters')?.addEventListener('click', clearAll);
    root.querySelector('#reset-2')?.addEventListener('click', clearAll);
    if (range) { state_.max = Number(range.max); }
    apply();
  }

  /* ------------------------------------------------------- product detail */
  function productDetail(root, p, c) {
    let color = p.colors[0].key;
    let size = null;
    let qty = 1;

    const setColor = (key) => {
      color = key;
      root.querySelectorAll('[data-color]').forEach((b) => { const selected=b.dataset.color===key; b.classList.toggle('is-on',selected); b.setAttribute('aria-pressed',String(selected)); });
      const obj = p.colors.find((x) => x.key === key);
      root.querySelector('#color-name').textContent = L(obj.name);
    };
    root.querySelectorAll('[data-color]').forEach((b) => b.addEventListener('click', () => setColor(b.dataset.color)));

    const setSize = (label) => {
      size = label;
      root.querySelectorAll('[data-size]').forEach((b) => b.classList.toggle('is-on', b.dataset.size === label));
      const s = p.sizes.find((x) => x.label === label);
      const line = root.querySelector('#stock-line');
      if (!s || s.stock === 0) {
        line.innerHTML = `<span class="stock-dot out"></span><span>${t('Sold out')}</span>`;
        const box = root.querySelector('#stock-alert');
        if (box) {
          box.hidden = false;
          const sel = box.querySelector('[name=size]');
          if (sel && [...sel.options].some((o) => o.value === label)) sel.value = label;
        }
        return;
      }
      const low = s.stock <= 3;
      line.innerHTML = `<span class="stock-dot ${low ? 'low' : ''}"></span><span>${low ? t('Low stock') : t('In stock')} · ${L({ en: 'size', ar: 'مقاس' })} ${label}</span>`;
    };
    root.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => setSize(b.dataset.size)));

    root.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
      qty = Math.max(1, Math.min(10, qty + Number(b.dataset.q)));
      root.querySelector('#qty-input').value = qty;
    }));
    root.querySelector('#qty-input')?.addEventListener('change', (e) => {
      qty = Math.max(1, Math.min(10, Number(e.target.value) || 1));
      e.target.value = qty;
    });

    const add = () => {
      if (!size) { toast(t('Please select a size')); root.querySelector('#sizes')?.animate?.([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 260 }); return false; }
      S.addToCart(p, { color, size, qty });
      toast(t('Added to bag'));
      return true;
    };
    root.querySelector('#add-to-bag')?.addEventListener('click', () => { if (add()) openCart(); });
    root.querySelector('#buy-now')?.addEventListener('click', () => { if (add()) window.HA.navigate('/checkout'); });
    root.querySelector('#wish-btn')?.addEventListener('click', (e) => {
      const on = S.toggleWish(p.id);
      e.currentTarget.setAttribute('aria-pressed', String(on));
      e.currentTarget.querySelector('span').textContent = on ? t('Saved') : t('Wishlist');
      toast(t(on ? 'Saved to wishlist' : 'Removed from wishlist'));
    });

    // gallery


    // accordions
    root.querySelectorAll('[data-acc] .acc__head').forEach((head) => head.addEventListener('click', () => {
      const acc = head.parentElement;
      const open = acc.classList.contains('is-open');
      root.querySelectorAll('[data-acc]').forEach((a) => { a.classList.remove('is-open'); a.querySelector('.acc__head').setAttribute('aria-expanded', 'false'); });
      if (!open) { acc.classList.add('is-open'); head.setAttribute('aria-expanded', 'true'); }
    }));

    // tabs
    root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      root.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('is-on', x === b));
      root.querySelectorAll('[data-panel]').forEach((panel) => { panel.hidden = panel.dataset.panel !== b.dataset.tab; });
    }));

    // review form: the review reaches the atelier on WhatsApp, the store publishes it
    root.querySelector('#review-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const lines = [
        `${L({ en: 'Review for', ar: 'تقييم لـ' })}: ${L(p.name)} (${p.sku})`,
        `${L({ en: 'Name', ar: 'الاسم' })}: ${String(f.get('name') || '').trim()}`,
        `${L({ en: 'Rating', ar: 'التقييم' })}: ${f.get('rating')}/5`,
        f.get('fit') ? `${L({ en: 'Fit', ar: 'القصة' })}: ${f.get('fit')}` : '',
        String(f.get('text') || '').trim(),
      ].filter(Boolean);
      const url = `https://wa.me/${ctx.content.BRAND.whatsapp}?text=${encodeURIComponent(lines.join(String.fromCharCode(10)))}`;
      const note = root.querySelector('#review-note');
      if (note) {
        note.hidden = false;
        note.innerHTML = `${L({ en: 'Send it to the atelier to publish:', ar: 'ابعته للأتيليه عشان يتنشر:' })} <a class="link-arrow" href="${url}" target="_blank" rel="noopener">${t('Open WhatsApp')} ${icon('arrow')}</a>`;
      }
      toast(t('Review ready to send'));
    });

    // back-in-stock alert
    root.querySelector('#alert-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const phone = String(f.get('phone') || '').trim();
      if (!egPhone(phone)) { toast(t('Enter a valid Egyptian mobile number')); return; }
      const sizeLabel = String(f.get('size'));
      S.addAlert({ slug: p.slug, sku: p.sku, size: sizeLabel, phone });
      const msg = [
        L({ en: 'Back in stock request', ar: 'طلب تنبيه بالتوفر' }),
        `${L(p.name)} (${p.sku})`,
        `${L({ en: 'Size', ar: 'المقاس' })}: ${sizeLabel}`,
        `${L({ en: 'Phone', ar: 'الرقم' })}: ${phone}`,
      ].join(String.fromCharCode(10));
      window.open(`https://wa.me/${ctx.content.BRAND.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      const note = root.querySelector('#alert-note');
      if (note) { note.hidden = false; note.textContent = L({ en: 'Saved on this device and sent to the atelier on WhatsApp. This build has no automatic email.', ar: 'اتحفظ على الجهاز واتبعت للأتيليه على واتساب. النسخة دي مفيهاش إيميل تلقائي.' }); }
      toast(t('Request saved'));
    });
  }

  /* ------------------------------------------------------------- cart page */
  function cartPageBind(root, c) {
    root.querySelectorAll('[data-qty]').forEach((b) => b.addEventListener('click', () => {
      const line = S.state.cart.find((l) => l.key === b.dataset.key);
      S.setQty(b.dataset.key, line.qty + Number(b.dataset.qty));
      rerender();
    }));
    root.querySelectorAll('[data-qty-input]').forEach((i) => i.addEventListener('change', () => { S.setQty(i.dataset.qtyInput, Number(i.value) || 1); rerender(); }));
    root.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => { S.removeLine(b.dataset.remove); toast(t('Removed from bag')); rerender(); }));
    root.querySelector('#coupon-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = new FormData(e.target).get('code');
      const coupon=ctx.coupons.find(c=>c.code===String(code||'').trim().toUpperCase());
      const sum=S.totals(ctx.byId,{zone:ctx.SHIPPING.zones.portsaid,freeOver:ctx.SHIPPING.freeOver});
      if(coupon && sum.subtotal<coupon.min){ toast(L({en:`This code applies from ${S.money(coupon.min,'en')}.`,ar:`الكود ده بيشتغل من ${S.money(coupon.min,'ar')}.`})); return; }
      const ok = S.applyCoupon(code, ctx.coupons);
      toast(t(ok ? 'Coupon applied' : 'Invalid coupon code'));
      rerender();
    });
  }

  /* -------------------------------------------------------------- checkout */
  function checkout(root, c) {
    const stepsEl = root.querySelector('#checkout-steps');
    const sumEl = root.querySelector('#checkout-summary');
    const draft = S.state.checkout || {
      step: 1, name: '', phone: '', phone2: '', gov: 'portsaid', city: 'Port Said', address: '', building: '', notes: '', payment: 'cod', gift: false, giftMsg: '',
    };
    const save = () => { S.state.checkout = draft; S.emit('persist'); };

    const govObj = () => ctx.GOVERNORATES.find((g) => g.key === draft.gov);
    const shippingZone = () => {
      const g = govObj();
      if (!g) return ctx.SHIPPING.zones.portsaid;
      const z = ctx.SHIPPING.zones[g.zone];
      return { fee: z.fee, days: z.days, name: L(g) };
    };

    const renderSummary = () => {
      const sum = S.totals(ctx.byId, { zone: shippingZone(), freeOver: ctx.SHIPPING.freeOver });
      const zone = shippingZone();
      sumEl.innerHTML = `<h4>${t('Order summary')}</h4>
        ${sum.lines.length ? sum.lines.map((l) => `<div style="display:flex;gap:10px;padding-block:8px;border-block-end:1px solid var(--line)">
          <img src="${l.product.img.sm}" alt="" style="width:44px;aspect-ratio:4/5;object-fit:cover">
          <div style="flex:1"><div style="font-size:13px">${pName(l.product)}</div><div class="small">${L(l.colorObj.name)} · ${l.size} · ×${l.qty}</div></div>
          <div class="small num">${S.money(l.lineTotal)}</div>
        </div>`).join('') : `<p class="small">${t('Your bag is empty')}</p>`}
        <div class="totals" style="margin-top:14px">
          <div><span>${t('Subtotal')}</span><span>${S.money(sum.subtotal)}</span></div>
          <div><span>${t('Shipping')} ${zone.name ? `· ${zone.name}` : ''}</span><span>${sum.shipping ? S.money(sum.shipping) : t('Free')}</span></div>
          ${sum.discount ? `<div><span>${t('Discount')}</span><span>−${S.money(sum.discount)}</span></div>` : ''}
          <div class="grand"><span>${t('Total')}</span><span>${S.money(sum.total)}</span></div>
        </div>
        ${zone.days ? `<p class="small" style="margin-top:10px">${t('Delivery estimate')}: ${zone.days} ${t('working days')}</p>` : ''}
        <a class="link-arrow" href="/cart" style="margin-top:14px">${t('Edit bag')} ${icon('arrow')}</a>`;
      return sum;
    };

    const messagePreview = (msg) => `<details class="order-preview">
      <summary>${L({ en: 'Preview the full WhatsApp message', ar: 'معاينة رسالة واتساب كاملة' })}</summary>
      <div class="order-msg">${esc(msg)}</div>
    </details>`;

    const dueOnDelivery = (sum) => `<div class="checkout-due"><span>${L({ en: 'Total due on delivery', ar: 'الإجمالي عند الاستلام' })}</span><strong class="num">${S.money(sum.total)}</strong></div>`;

    const stepsBar = () => `<div class="steps">
      ${[[1, t('Customer information')], [2, t('Delivery address')], [3, t('Order review')], [4, t('WhatsApp handoff')]].map(([n, label], i) => `
        <div class="step ${draft.step === n ? 'is-on' : draft.step > n ? 'is-done' : ''}"><i>${draft.step > n ? '✓' : n}</i><span>${label}</span></div>
        ${i < 3 ? '<span class="step-sep"></span>' : ''}`).join('')}
    </div>`;

    let lastStep = null;
    const render = () => {
      save();
      const sum = renderSummary();
      if (!sum.lines.length) {
        stepsEl.innerHTML = `<div class="panel" style="text-align:center;padding:40px">${monogram(48)}<h2 style="margin:16px 0 10px">${t('Your bag is empty')}</h2><a class="btn" href="/shop">${t('Shop all')}</a></div>`;
        return;
      }
      if (draft.step === 1) {
        stepsEl.innerHTML = `${stepsBar()}
          <form class="panel" id="step1" style="display:grid;gap:16px">
            <h3>${t('Customer information')}</h3>
            <div class="form-grid">
              <div class="field field--full"><label>${t('Full name')} *</label><input name="name" value="${esc(draft.name)}" required autocomplete="name"></div>
              <div class="field"><label>${t('Phone number')} *</label><input name="phone" dir="ltr" value="${esc(draft.phone)}" inputmode="tel" placeholder="01xxxxxxxxx" required autocomplete="tel"></div>
              <div class="field"><label>${t('Alternative phone')} (${t('optional')})</label><input name="phone2" dir="ltr" value="${esc(draft.phone2)}" inputmode="tel"></div>
              <div class="field field--full"><label>${L({ en: 'Referral code', ar: 'كود إحالة' })} (${t('optional')})</label><input name="referral" dir="ltr" value="${esc(draft.referral)}" placeholder="AF-XXXX" autocapitalize="characters" spellcheck="false"></div>
            </div>
            <label class="check"><input type="checkbox" name="gift" ${draft.gift ? 'checked' : ''}> <span>${t('This is a gift')}</span></label>
            <div class="field" id="gift-fields" ${draft.gift ? '' : 'hidden'}><label>${t('Gift message')}</label><textarea name="giftMsg">${esc(draft.giftMsg)}</textarea></div>
            <button class="btn" type="submit">${t('Continue')}</button>
          </form>`;
        const form = stepsEl.querySelector('#step1');
        form.querySelector('[name=gift]').addEventListener('change', (e) => {
          form.querySelector('#gift-fields').hidden = !e.target.checked;
          draft.gift = e.target.checked;
        });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const f = new FormData(form);
          const name = String(f.get('name')).trim();
          const phone = String(f.get('phone')).trim();
          let bad = false;
          form.querySelectorAll('.field').forEach((x) => x.classList.remove('is-error'));
          if (name.length < 3) { markErr(form.querySelector('[name=name]'), t('This field is required')); bad = true; }
          if (!egPhone(phone)) { markErr(form.querySelector('[name=phone]'), t('Enter a valid Egyptian mobile number')); bad = true; }
          const phone2 = String(f.get('phone2') || '').trim();
          if (phone2 && !egPhone(phone2)) { markErr(form.querySelector('[name=phone2]'), t('Enter a valid Egyptian mobile number')); bad = true; }
          const referral = String(f.get('referral') || '').trim().toUpperCase();
          if (referral && !S.isReferralCode(referral)) { markErr(form.querySelector('[name=referral]'), L({ en: 'Check the code, it looks like AF-XXXX.', ar: 'راجع الكود، شكله زي AF-XXXX.' })); bad = true; }
          if (bad) return;
          Object.assign(draft, { name, phone, phone2, referral, gift: !!f.get('gift'), giftMsg: String(f.get('giftMsg') || ''), step: 2 });
          render();
        });
      } else if (draft.step === 2) {
        stepsEl.innerHTML = `${stepsBar()}
          <form class="panel" id="step2" style="display:grid;gap:16px">
            <h3>${t('Delivery address')}</h3>
            <div class="form-grid">
              <div class="field"><label>${t('Governorate')} *</label>
                <select name="gov" required>
                  <option value="">—</option>
                  ${ctx.GOVERNORATES.map((g) => `<option value="${g.key}" ${draft.gov === g.key ? 'selected' : ''}>${L(g)}</option>`).join('')}
                </select>
              </div>
              <div class="field"><label>${t('City / area')} *</label>
                <select name="city" required ${draft.gov ? '' : 'disabled'}>
                  <option value="">—</option>
                  ${(govObj()?.cities || []).map(([en, ar]) => `<option value="${en}" ${draft.city === en ? 'selected' : ''}>${L({ en, ar })}</option>`).join('')}
                </select>
              </div>
              <div class="field field--full"><label>${t('Full address')} *</label><input name="address" value="${esc(draft.address)}" required placeholder="${L({ en: 'Street name and number', ar: 'اسم الشارع ورقمه' })}"></div>
              <div class="field field--full"><label>${t('Building / apartment')} *</label><input name="building" value="${esc(draft.building)}" placeholder="${L({ en: 'Building, floor, apartment', ar: 'العمارة، الدور، الشقة' })}"></div>
              <div class="field field--full"><label>${t('Delivery notes')} (${t('optional')})</label><textarea name="notes">${esc(draft.notes)}</textarea></div>
            </div>
            <div class="label">${t('Payment method')}</div>
            <div class="pay-opt is-on"><span><strong>${t('Cash on delivery')}</strong><span>${L({ en: 'Pay the courier in cash when your order arrives. Nothing is due when you place the order.', ar: 'بتدفع للمندوب نقدًا لما طلبك يوصل. مش مطلوب منك تدفع حاجة وقت الطلب.' })}</span></span></div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="btn btn--ghost" type="button" id="back1">${t('Back')}</button>
              <button class="btn" type="submit">${t('Continue to review')}</button>
            </div>
          </form>`;
        const form = stepsEl.querySelector('#step2');
        form.querySelector('[name=gov]').addEventListener('change', (e) => {
          draft.gov = e.target.value; draft.city = '';
          render();
        });
        form.querySelector('#back1').addEventListener('click', () => { draft.step = 1; render(); });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const f = new FormData(form);
          let bad = false;
          form.querySelectorAll('.field').forEach((x) => x.classList.remove('is-error'));
          if (!f.get('gov')) { markErr(form.querySelector('[name=gov]'), t('This field is required')); bad = true; }
          if (!f.get('city')) { markErr(form.querySelector('[name=city]'), t('This field is required')); bad = true; }
          if (String(f.get('address') || '').trim().length < 6) { markErr(form.querySelector('[name=address]'), t('This field is required')); bad = true; }
          if (String(f.get('building') || '').trim().length < 2) { markErr(form.querySelector('[name=building]'), t('This field is required')); bad = true; }
          if (bad) return;
          Object.assign(draft, { city: f.get('city'), address: f.get('address'), building: f.get('building'), notes: f.get('notes'), step: 3 });
          render();
        });
      } else if (draft.step === 3) {
        const zone = shippingZone();
        const msg = buildMessage(sum, zone);
        stepsEl.innerHTML = `${stepsBar()}
          <div class="panel" style="display:grid;gap:18px">
            <h3>${t('Order review')}</h3>
            <div class="form-grid">
              <div><div class="eyebrow">${t('Customer information')}</div><p style="margin-top:8px">${esc(draft.name)}<br>${esc(draft.phone)}${draft.phone2 ? `<br>${esc(draft.phone2)}` : ''}</p></div>
              <div><div class="eyebrow">${t('Delivery address')}</div><p style="margin-top:8px">${esc(draft.address)}${draft.building ? `, ${esc(draft.building)}` : ''}<br>${esc(draft.city)}, ${esc(L(govObj() || { en: draft.gov, ar: draft.gov }))}<br>${t('Delivery estimate')}: ${zone.days} ${t('working days')}</p></div>
            </div>
            ${draft.notes ? `<div><div class="eyebrow">${t('Delivery notes')}</div><p style="margin-top:6px">${esc(draft.notes)}</p></div>` : ''}
            ${draft.gift ? `<div><div class="eyebrow">${t('This is a gift')}</div><p style="margin-top:6px">${esc(draft.giftMsg || '—')}</p></div>` : ''}
            ${draft.referral ? `<div><div class="eyebrow">${L({ en: 'Referral code', ar: 'كود إحالة' })}</div><p style="margin-top:6px" dir="ltr">${esc(draft.referral)}</p></div>` : ''}
            <div><div class="eyebrow">${t('Payment method')}</div><p style="margin-top:6px">${paymentLabel()}</p></div>
            ${dueOnDelivery(sum)}
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="btn btn--ghost" id="back2">${t('Back')}</button>
              <button class="btn" id="to-wa">${t('Continue')}</button>
            </div>
            ${messagePreview(msg)}
          </div>`;
        stepsEl.querySelector('#back2').addEventListener('click', () => { draft.step = 2; render(); });
        stepsEl.querySelector('#to-wa').addEventListener('click', () => { draft.step = 4; render(); });
      } else {
        const zone = shippingZone();
        const msg = buildMessage(sum, zone);
        const ref = draft.ref || (draft.ref = S.newOrderRef());
        const link = `https://wa.me/${ctx.content.BRAND.whatsapp}?text=${encodeURIComponent(msg)}`;
        stepsEl.innerHTML = `${stepsBar()}
          <div class="panel" style="display:grid;gap:16px">
            <div class="eyebrow">${t('Order reference')}</div>
            <h3 style="font-size:26px;letter-spacing:.08em">${ref}</h3>
            <p>${L({ en: 'Your order is prepared, not confirmed. Send the message on WhatsApp and the store will confirm availability and delivery time with you.', ar: 'طلبك اتجهز، لكنه مش مؤكد. ابعت الرسالة على واتساب والمتجر هيأكد التوفر وميعاد التوصيل معاك.' })}</p>
            ${dueOnDelivery(sum)}
            <div class="checkout-actions">
              <a class="btn btn--wa" href="${link}" target="_blank" rel="noopener" id="wa-open">${icon('whatsapp')} ${t('Open WhatsApp')}</a>
              <button class="btn btn--ghost" id="copy-msg">${t('Copy message')}</button>
              <a class="btn btn--ghost" href="/track?ref=${ref}">${t('Track your order')}</a>
            </div>
            ${messagePreview(msg)}
            <p class="small">${L({ en: 'Nothing is charged on this site. The order is only confirmed after the store replies on WhatsApp.', ar: 'مفيش أي دفع على الموقع. الطلب بيتأكد بس بعد رد المتجر على واتساب.' })}</p>
          </div>`;
        stepsEl.querySelector('#copy-msg').addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(msg); toast(t('Copied')); } catch { toast(t('Copied')); }
        });
        stepsEl.querySelector('#wa-open').addEventListener('click', () => {
          if (draft.orderSaved) return;
          const order = {
            ref, createdAt: Date.now(), status: 'pending', handoffAt: Date.now(),
            name: draft.name, phone: draft.phone, phone2: draft.phone2,
            gov: draft.gov, city: draft.city, address: draft.address, building: draft.building, notes: draft.notes,
            payment: draft.payment, gift: draft.gift, giftMsg: draft.giftMsg, referral: draft.referral || null,
            lines: sum.lines.map((l) => ({ id: l.product.id, name: L(l.product.name), color: L(l.colorObj.name), size: l.size, qty: l.qty, price: l.product.price })),
            subtotal: sum.subtotal, shipping: sum.shipping, discount: sum.discount, total: sum.total, message: msg,
          };
          S.saveOrder(order);
          draft.orderSaved = true;
          S.clearCart();
          S.state.checkout = null;
          setTimeout(() => rerender(), 400);
        });
      }
      if (lastStep !== null && lastStep !== draft.step) {
        ui.reveal(stepsEl.querySelector('.panel') || stepsEl, { focus: true });
      }
      lastStep = draft.step;
    };

    const markErr = (input, msg) => {
      const field = input.closest('.field');
      field.classList.add('is-error');
      if (!field.querySelector('.field__err')) field.insertAdjacentHTML('beforeend', `<span class="field__err">${msg}</span>`);
    };

    const paymentLabel = () => t('Cash on delivery');
    const cityAr = () => { const pair = (govObj()?.cities || []).find(([en]) => en === draft.city); return pair ? pair[1] : draft.city; };
    const arNum = (n) => String(n);
    const buildMessage = (sum, zone) => {
      const g = govObj();
      const items = sum.lines.map((l, i) => `${arNum(i + 1)}. \u0627\u0644\u0645\u0646\u062a\u062c: ${L(l.product.name)}
   \u0627\u0644\u0644\u0648\u0646: ${L(l.colorObj.name)}
   \u0627\u0644\u0645\u0642\u0627\u0633: ${l.size}
   \u0627\u0644\u0643\u0645\u064a\u0629: ${arNum(l.qty)}
   \u0633\u0639\u0631 \u0627\u0644\u0642\u0637\u0639\u0629: ${S.money(l.product.price, 'ar')}${l.qty > 1 ? `\n   \u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0628\u0646\u062f: ${S.money(l.lineTotal, 'ar')}` : ''}`).join('\n\n');
      const days = zone.days ? ` (\u0627\u0644\u062a\u0648\u0635\u064a\u0644 \u062e\u0644\u0627\u0644 ${arNum(zone.days)} \u064a\u0648\u0645 \u0639\u0645\u0644)` : '';
      const ship = sum.shipping ? `${S.money(sum.shipping, 'ar')}${days}` : `\u0645\u062c\u0627\u0646\u064a${days}`;
      const lines = [
        'HECTOR ATELIER',
        '\u0645\u0631\u062d\u0628\u0627\u064b\u060c \u0623\u0631\u063a\u0628 \u0641\u064a \u0639\u0645\u0644 \u0637\u0644\u0628 \u062c\u062f\u064a\u062f.',
                `\u0631\u0642\u0645 \u0627\u0644\u0637\u0644\u0628: ${draft.ref || '\u064a\u062a\u062d\u062f\u062f \u0639\u0646\u062f \u0627\u0644\u0625\u0631\u0633\u0627\u0644'}`,
        '',
        '\u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0639\u0645\u064a\u0644:',
        `\u0627\u0644\u0627\u0633\u0645: ${draft.name}`,
        `\u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644: ${draft.phone}`,
        draft.phone2 ? `\u0645\u0648\u0628\u0627\u064a\u0644 \u0628\u062f\u064a\u0644: ${draft.phone2}` : null,
        `\u0627\u0644\u0645\u062d\u0627\u0641\u0638\u0629: ${g ? L(g) : draft.gov}`,
        `\u0627\u0644\u0645\u062f\u064a\u0646\u0629: ${cityAr()}`,
        `\u0627\u0644\u0639\u0646\u0648\u0627\u0646: ${draft.address}`,
        draft.building ? `\u0627\u0644\u0639\u0645\u0627\u0631\u0629/\u0627\u0644\u0634\u0642\u0629: ${draft.building}` : null,
        draft.notes ? `\u0645\u0644\u0627\u062d\u0638\u0627\u062a \u0627\u0644\u062a\u0648\u0635\u064a\u0644: ${draft.notes}` : null,
        '',
        '\u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a:',
        '',
        items,
        '',
        `\u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0641\u0631\u0639\u064a: ${S.money(sum.subtotal, 'ar')}`,
        `\u0627\u0644\u0634\u062d\u0646: ${ship}`,
        sum.discount ? `\u0627\u0644\u062e\u0635\u0645: -${S.money(sum.discount, 'ar')}` : null,
        `\u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a: ${S.money(sum.total, 'ar')}`,
        '',
        `\u0637\u0631\u064a\u0642\u0629 \u0627\u0644\u062f\u0641\u0639: ${paymentLabel()}`,
        draft.referral ? `\u0643\u0648\u062f \u0627\u0644\u0625\u062d\u0627\u0644\u0629: ${draft.referral}` : null,
        draft.gift ? `\u0627\u0644\u0637\u0644\u0628 \u0647\u062f\u064a\u0629: \u0646\u0639\u0645 - ${draft.giftMsg || '\u0645\u0646 \u063a\u064a\u0631 \u0631\u0633\u0627\u0644\u0629'}` : null,
        '',
        '\u0634\u0643\u0631\u0627\u064b.',
      ].filter((line) => line !== null);
      return lines.join('\n');
    };

    render();
  }

  /* ----------------------------------------------------------------- track */
  function track(root, c) {
    const out = root.querySelector('#track-result');
    const draw = (order) => {
      if (!order) return;
      const flow = [['pending', 'Pending confirmation'], ['confirmed', 'Confirmed'], ['preparing', 'Preparing'], ['shipped', 'Shipped'], ['out-for-delivery', 'Out for delivery'], ['delivered', 'Delivered']];
      const idx = flow.findIndex(([k]) => k === order.status);
      out.innerHTML = `<div class="panel">
        <div class="eyebrow">${t('Order reference')}</div>
        <h3 style="margin:8px 0 4px">${order.ref}</h3>
        <p class="small">${new Date(order.createdAt).toLocaleString()} · ${S.money(order.total)}</p>
        <ul class="timeline" style="margin-top:18px">
          ${flow.map(([k, label], i) => `<li class="${i <= idx ? 'is-done' : ''}"><i>${i <= idx ? '✓' : i + 1}</i><div><div style="font-size:14px">${t(label)}</div>${order.statusAt?.[k] ? `<div class="small">${new Date(order.statusAt[k]).toLocaleString()}</div>` : ''}</div></li>`).join('')}
        </ul>
        <div style="margin-top:18px">${order.lines.map((l) => `<div style="display:flex;justify-content:space-between;padding-block:6px;border-block-end:1px solid var(--line)"><span class="small">${esc(l.name)} · ${esc(l.color)} · ${l.size} ×${l.qty}</span><span class="small num">${S.money(l.price * l.qty)}</span></div>`).join('')}</div>
        <p class="small" style="margin-top:14px">${L({ en: 'Statuses advance only when the store updates them. In this build the store side is the dashboard, and orders live on the device that placed them.', ar: 'الحالة بتتقدم بس لما المتجر يحدّثها. في النسخة دي جانب المتجر هو لوحة التحكم، والطلبات على الجهاز اللي اتعمل عليها.' })}</p>
      </div>`;
    };
    const q = new URLSearchParams(location.search);
    if (q.get('ref')) {
      const found = S.state.orders.find((o) => o.ref === q.get('ref'));
      if (found) { root.querySelector('[name=ref]').value = found.ref; root.querySelector('[name=phone]').value = found.phone; draw(found); }
    }
    root.querySelector('#track-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const found = S.findOrder(f.get('ref'), f.get('phone'));
      if (!found) {
        out.innerHTML = `<div class="panel"><h3>${t('Order not found on this device')}</h3><p class="small" style="margin-top:10px">${L({ en: 'Check the reference and phone number, or message us on WhatsApp and we will look it up.', ar: 'راجع رقم الطلب والموبايل، أو كلّمنا على واتساب ونبص عليه.' })}</p><a class="btn btn--wa" style="margin-top:16px" href="https://wa.me/201029693315" target="_blank" rel="noopener">${t('Chat on WhatsApp')}</a></div>`;
        return;
      }
      draw(found);
    });
  }

  /* ------------------------------------------------------------------ quiz */
  function quiz(root, c) {
    const body = root.querySelector('#quiz-body');
    const questions = ctx.content.QUIZ;
    const answers = {};
    let step = 0;

    const progress = () => root.querySelectorAll('[data-p]').forEach((el, i) => el.classList.toggle('on', i <= step));

    const drawQ = () => {
      progress();
      const q = questions[step];
      body.innerHTML = `<div class="eyebrow">${t('Step')} ${step + 1} ${t('of')} ${questions.length}</div>
        <h2 style="margin:12px 0 6px;font-size:clamp(24px,3vw,36px)">${L(q.q)}</h2>
        <div class="quiz-options">
          ${q.options.map((o) => `<button class="quiz-opt" data-opt="${o.k}"><strong>${L(o)}</strong>${o.d ? `<span>${L(o.d)}</span>` : ''}</button>`).join('')}
        </div>`;
      body.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
        answers[q.key] = b.dataset.opt;
        step += 1;
        if (step < questions.length) drawQ(); else results();
      }));
    };

    const results = () => {
      progress();
      const budgetMax = ctx.content.QUIZ.find(q=>q.key==='budget')?.options.find(o=>o.k===answers.budget)?.max || 99999;
      const colourMap = { black: ['black', 'charcoal'], neutral: ['ivory', 'beige', 'cream', 'stone'], earth: ['brown', 'olive', 'chocolate'], cool: ['navy', 'grey'] };
      const wanted = colourMap[answers.colour] || [];
      const catMap = { tops: ['hoodies', 'sweatshirts'], tees: ['shirts'], bottoms: ['pants'], shoes: ['sneakers'] };
      const cats = catMap[answers.shopping] || ['hoodies', 'tshirts', 'pants', 'sneakers'];
      let picks = ctx.products.filter((p) => cats.includes(p.cat) && p.price <= budgetMax);
      if (answers.fit) picks = picks.filter((p) => p.fit.en.toLowerCase().includes(answers.fit) || p.fit.en === 'Regular').concat(picks.filter((p) => !p.fit.en.toLowerCase().includes(answers.fit))).slice(0, 12);
      if (wanted.length) picks = picks.sort((a, b) => (b.colors.some((c2) => wanted.includes(c2.key)) ? 1 : 0) - (a.colors.some((c2) => wanted.includes(c2.key)) ? 1 : 0));
      picks = [...new Map(picks.map((p) => [p.id, p])).values()].slice(0, 8);
      const outfit = ['hoodies', 'pants', 'sneakers'].map((k) => ctx.products.find((p) => p.cat === k && p.price <= budgetMax)).filter(Boolean);
      body.innerHTML = `<div class="eyebrow">${t('Your edit')}</div>
        <h2 style="margin:12px 0 6px">${L({ en: 'Built from your answers', ar: 'مبني على إجاباتك' })}</h2>
        <p class="lede">${L({ en: 'Pieces that match the fit, colour and budget you picked.', ar: 'قطع تناسب القصة واللون والميزانية اللي اخترتها.' })}</p>
        <div class="product-grid" style="margin-top:26px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">${picks.map((p) => productCard(p, { flat: true })).join('')}</div>
        ${outfit.length ? `<div style="margin-top:34px;border-block-start:1px solid var(--line);padding-block-start:24px">
          <h2 style="margin-bottom:14px;font-size:22px">${t('Complete your look')}</h2>
          <div style="display:flex;gap:12px;flex-wrap:wrap">${outfit.map((p) => `<a href="/product/${p.slug}" style="display:flex;gap:10px;align-items:center;border:1px solid var(--line);padding:8px"><img src="${p.img.sm}" alt="" style="width:44px;aspect-ratio:4/5;object-fit:cover"><span style="font-size:13px">${pName(p)}<br><span class="small">${S.money(p.price)}</span></span></a>`).join('')}</div>
          <button class="btn" id="quiz-add" style="margin-top:16px">${t('Add outfit to bag')}</button>
        </div>` : ''}
        <div style="display:flex;gap:10px;margin-top:26px"><button class="btn btn--ghost" id="quiz-restart">${t('Restart')}</button><a class="btn btn--ghost" href="/shop">${t('Shop all')}</a></div>`;
      ui.enableTilt(root);
      body.querySelector('#quiz-restart')?.addEventListener('click', () => { step = 0; drawQ(); });
      body.querySelector('#quiz-add')?.addEventListener('click', () => {
        outfit.forEach((p) => S.addToCart(p, { silent: true }));
        toast(t('Added to bag')); openCart();
      });
    };

    drawQ();
  }

  /* ---------------------------------------------------------------- bundle */
  function bundle(root, c) {
    const chosen = {};
    const slots = ['tshirts', 'pants', 'sneakers', 'accessories'];
    const preview = root.querySelector('#bundle-preview');
    const totalEl = root.querySelector('#bundle-total');
    const render = () => {
      const items = Object.values(chosen).filter(Boolean);
      preview.innerHTML = items.length
        ? items.map((p) => `<div class="wm" style="position:relative;aspect-ratio:4/5;overflow:hidden;background:#e7e1d5"><img src="${p.img.sm}" alt="" style="width:100%;height:100%;object-fit:cover"></div>`).join('')
        : `<p class="small" style="grid-column:1/-1">${L({ en: 'Choose a piece in each slot to build the look.', ar: 'اختار قطعة في كل خانة لبناء الإطلالة.' })}</p>`;
      const total = items.reduce((a, p) => a + p.price, 0);
      totalEl.textContent = S.money(total);
    };
    root.querySelectorAll('[data-slot-select]').forEach((sel) => sel.addEventListener('change', () => {
      const p = ctx.byId[sel.value] || null;
      chosen[sel.dataset.slotSelect] = p;
      const panel = sel.closest('[data-slot]');
      panel.querySelector('[data-slot-name]').innerHTML = p ? `${pName(p)} · ${S.money(p.price)}` : L({ en: 'Nothing chosen', ar: 'مفيش اختيار' });
      render();
    }));
    root.querySelector('#bundle-add').addEventListener('click', () => {
      const items = Object.values(chosen).filter(Boolean);
      if (!items.length) { toast(L({ en: 'Choose at least one piece', ar: 'اختار قطعة واحدة على الأقل' })); return; }
      items.forEach((p) => S.addToCart(p, { silent: true }));
      toast(t('Added to bag')); openCart();
    });
    render();
  }

  /* ----------------------------------------------------------- search page */
  function searchPage(root, c) {
    const input = root.querySelector('#page-search-input');
    const out = root.querySelector('#search-page-results');
    const sug = root.querySelector('#search-page-suggest');
    const q0 = new URLSearchParams(location.search).get('q') || '';
    input.value = q0;
    const run = (q) => {
      const hits = q.trim().length < 2 ? [] : ctx.products.filter((p) => `${p.name.en} ${p.name.ar} ${p.type.en} ${p.type.ar} ${p.cat} ${p.colors.map((x) => x.key).join(' ')}`.toLowerCase().includes(q.toLowerCase())).slice(0, 24);
      out.innerHTML = hits.length
        ? `<div class="product-grid">${hits.map((p) => productCard(p)).join('')}</div>`
        : q.trim() ? `<div class="empty-state"><h3>${t('No results')}</h3><p>${t('Try a different word, or browse the categories below.')}</p></div>` : '';
      ui.enableTilt(root);
      sug.innerHTML = `<div class="label" style="margin-bottom:10px">${t('Category')}</div><div style="display:flex;gap:8px;flex-wrap:wrap">${ctx.categories.map((cc) => `<a class="badge" style="padding:8px 12px;border:1px solid var(--line)" href="/shop/${cc.key}">${L(cc)}</a>`).join('')}</div>`;
    };
    input.addEventListener('input', () => run(input.value));
    root.querySelector('#page-search').addEventListener('submit', (e) => {
      e.preventDefault();
      S.addSearch(input.value);
      history.replaceState({}, '', `/search?q=${encodeURIComponent(input.value)}`);
      run(input.value);
    });
    if (q0) run(q0);
  }

  /* ------------------------------------------------------------ countdowns */
  function countdowns(root) {
    const els = root.querySelectorAll('[data-countdown]');
    if (!els.length) return;
    const tick = () => {
      els.forEach((el) => {
        const target = new Date(el.dataset.countdown).getTime();
        const diff = Math.max(0, target - Date.now());
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        el.innerHTML = [[d, 'days'], [h, 'hrs'], [m, 'min'], [s, 'sec']].map(([v, k]) => `<div><b>${String(v).padStart(2, '0')}</b><span>${k}</span></div>`).join('');
      });
    };
    tick();
    const iv = setInterval(tick, 1000);
    setTimeout(() => clearInterval(iv), 60 * 60 * 1000);
  }

  return { railNav, heroTilt, tiltStage, shopFilters, productDetail, cartPageBind, checkout, track, quiz, bundle, searchPage, countdowns };
}
