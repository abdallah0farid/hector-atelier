// Client state, persistence and cart math.
// Everything lives in localStorage under one key so the store works with no
// backend. Order records are device-local by design; the store confirms orders
// on WhatsApp.

const KEY = 'hector.atelier.v1';

const DEFAULT = {
  lang: 'ar',
  cart: [],
  wishlist: [],
  recentlyViewed: [],
  orders: [],
  reviews: {},
  alerts: [],
  searches: [],
  member: null,
  prefs: { personalisation: true, notifications: { drops: true, restock: true, orders: true, offers: false } },
  coupon: null,
  gift: { enabled: false, message: '', wrap: false },
  checkout: null,
  seenLoader: false,
  counters: { views: {}, carts: {} },
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT), ...parsed, prefs: { ...DEFAULT.prefs, ...(parsed.prefs || {}) } };
  } catch {
    return structuredClone(DEFAULT);
  }
}

export const state = load();

const listeners = new Set();
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function emit(type, detail) {
  save();
  listeners.forEach((fn) => fn(type, detail));
}

let saveTimer = null;
// Write immediately: used before a navigation so nothing is lost to the debounce.
export function flush() {
  clearTimeout(saveTimer);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
}
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  }, 60);
}

export function setLang(lang) {
  state.lang = lang;
  emit('lang', lang);
}

export const money = (n, lang = state.lang) => {
  const v = Math.round(Number(n) || 0);
  return lang === 'ar' ? `${v.toLocaleString('en-US')} ج.م` : `EGP ${v.toLocaleString('en-US')}`;
};

export const lineKey = (id, color, size) => `${id}__${color}__${size}`;

export function addToCart(product, { color, size, qty = 1, silent = false } = {}) {
  const c = color || (product.colors[0] && product.colors[0].key);
  const s = size || (product.sizes.find((x) => x.stock > 0) || {}).label;
  const key = lineKey(product.id, c, s);
  const existing = state.cart.find((l) => l.key === key);
  const stock = (product.sizes.find((x) => x.label === s) || { stock: 0 }).stock;
  if (existing) existing.qty = Math.min(stock || 99, existing.qty + qty);
  else state.cart.push({ key, id: product.id, color: c, size: s, qty, addedAt: Date.now() });
  state.counters.carts[product.id] = (state.counters.carts[product.id] || 0) + 1;
  emit(silent ? 'cart-silent' : 'cart-add', { product, color: c, size: s, qty });
  return key;
}

export function setQty(key, qty) {
  const line = state.cart.find((l) => l.key === key);
  if (!line) return;
  if (qty <= 0) return removeLine(key);
  line.qty = Math.min(99, Math.max(1, qty));
  emit('cart-update', { key });
}

export function removeLine(key) {
  state.cart = state.cart.filter((l) => l.key !== key);
  emit('cart-remove', { key });
}

export function clearCart() { state.cart = []; emit('cart-clear'); }

export function cartCount() { return state.cart.reduce((a, l) => a + l.qty, 0); }

export function toggleWish(id) {
  const on = state.wishlist.includes(id);
  state.wishlist = on ? state.wishlist.filter((x) => x !== id) : [...state.wishlist, id];
  emit(on ? 'wish-off' : 'wish-on', { id });
  return !on;
}

export function pushRecent(id) {
  state.recentlyViewed = [id, ...state.recentlyViewed.filter((x) => x !== id)].slice(0, 12);
  state.counters.views[id] = (state.counters.views[id] || 0) + 1;
  save();
}

export function trackView(id) {
  state.counters.views[id] = (state.counters.views[id] || 0) + 1;
  save();
}

export function applyCoupon(code, coupons) {
  const clean = String(code || '').trim().toUpperCase();
  const found = coupons.find((c) => c.code === clean);
  if (!found) { state.coupon = null; emit('coupon-fail'); return null; }
  state.coupon = { ...found };
  emit('coupon-ok', found);
  return found;
}
export function clearCoupon() { state.coupon = null; emit('coupon-clear'); }

// Totals take a catalog map and the shipping config.
export function reconcileCart(catalog) {
  const before = state.cart.length;
  state.cart = state.cart.filter((line) => {
    const p=catalog[line.id];
    return p?.colors.some((c)=>c.key===line.color) && p.sizes.some((s)=>s.label===line.size && s.stock>0);
  });
  const removed = before-state.cart.length;
  if(removed) save();
  return removed;
}

export function totals(catalog, shippingCfg) {
  const lines = state.cart.map((l) => {
    const p = catalog[l.id];
    if (!p) return null;
    const color = p.colors.find((c) => c.key === l.color);
    if (!color) return null;
    return { ...l, product: p, colorObj: color, lineTotal: p.price * l.qty };
  }).filter(Boolean);

  const subtotal = lines.reduce((a, l) => a + l.lineTotal, 0);
  let discount = 0;
  let freeShip = false;
  if (state.coupon && subtotal >= (state.coupon.min || 0)) {
    if (state.coupon.type === 'percent') discount = Math.round((subtotal * state.coupon.value) / 100);
    if (state.coupon.type === 'shipping') freeShip = true;
  }
  const zone = shippingCfg.zone;
  let shipping = 0;
  if (subtotal > 0) {
    if (freeShip || subtotal >= shippingCfg.freeOver) shipping = 0;
    else shipping = zone ? zone.fee : 0;
  }
  const total = Math.max(0, subtotal - discount) + shipping;
  return { lines, subtotal, discount, shipping, total, count: cartCount(), freeShipThreshold: shippingCfg.freeOver };
}

export function newOrderRef() {
  const d = new Date();
  const stamp = `${d.getFullYear()}`.slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `HA-${stamp}-${rand}`;
}

export const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'shipped', 'out-for-delivery', 'delivered', 'cancelled'];

export function saveOrder(order) {
  state.orders = [order, ...state.orders].slice(0, 60);
  emit('order-saved', order);
}

export function findOrder(ref, phone) {
  const norm = (s) => String(s || '').replace(/[^\d]/g, '').replace(/^20/, '0');
  return state.orders.find((o) => o.ref.toLowerCase() === String(ref || '').trim().toLowerCase() && norm(o.phone) === norm(phone));
}

export function updateOrderStatus(ref, status, note) {
  const o = state.orders.find((x) => x.ref === ref);
  if (!o) return;
  o.status = status;
  o.statusAt = o.statusAt || {};
  o.statusAt[status] = Date.now();
  if (note) o.notes = [...(o.notes || []), { at: Date.now(), note }];
  emit('order-status', o);
}

export function addReview(productId, review) {
  const list = state.reviews[productId] || [];
  state.reviews[productId] = [{ ...review, at: Date.now(), verified: false }, ...list];
  emit('review-add', { productId });
}

export function addAlert(entry) {
  state.alerts = [{ ...entry, at: Date.now() }, ...state.alerts].slice(0, 40);
  emit('alert-add', entry);
}

export function addSearch(q) {
  const clean = q.trim();
  if (clean.length < 2) return;
  state.searches = [clean, ...state.searches.filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
  save();
}

export function joinMember(profile) {
  state.member = { ...profile, joinedAt: Date.now(), points: state.member?.points || 0, earned: state.member?.earned || state.member?.points || 0 };
  emit('member-join', state.member);
}

export function awardPoints(points, reason) {
  if (!state.member) return;
  state.member.points = (state.member.points || 0) + points;
  state.member.earned = (state.member.earned || 0) + Math.max(0, points);
  state.member.ledger = [...(state.member.ledger || []), { at: Date.now(), points, reason }];
  emit('points', state.member);
}

// Level is earned on lifetime points, so spending points never demotes anyone.
export const memberPoints = () => Number(state.member?.earned ?? state.member?.points ?? 0);

// Referral code: random, generated once per member and kept on the device.
// Deliberately not derived from the phone number, so a code cannot be reversed
// back into it or guessed from a number someone already knows.
const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function refChunk(n) {
  const out = [];
  const buf = new Uint8Array(n);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(buf);
  else for (let i = 0; i < n; i += 1) buf[i] = Math.floor(Math.random() * 256);
  for (let i = 0; i < n; i += 1) out.push(REF_ALPHABET[buf[i] % REF_ALPHABET.length]);
  return out.join('');
}

export function referralCode() {
  if (!state.member) return null;
  const name = String(state.member.name || '').trim();
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'HA';
  if (!/^[A-Z]{1,2}-[A-Z2-9]{4}$/.test(state.member.referral || '')) {
    state.member.referral = `${initials}-${refChunk(4)}`;
    save();
  }
  return state.member.referral;
}

export const isReferralCode = (s) => /^[A-Z]{1,2}-[A-Z2-9]{4}$/.test(String(s || '').trim().toUpperCase());

export function resetAll() {
  localStorage.removeItem(KEY);
  Object.assign(state, structuredClone(DEFAULT));
  emit('reset');
}

export function exportState() {
  return JSON.stringify(state, null, 2);
}
