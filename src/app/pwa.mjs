// HECTOR ATELIER — installable app.
// Registers the service worker and, where the browser supports it natively
// (Chrome on Android and desktop), invites the visitor to install the store.
// iOS has no programmatic prompt: nothing is shown there, the manifest and the
// apple-touch-icon simply make Add to Home Screen work for anyone who chooses it.

const KEY = 'ha.pwa';
const DAY = 86400000;
const SNOOZE_DAYS = 30;
const MIN_VISITS = 2;
const ENGAGE_MS = 60000;
const ENGAGE_SCROLL = 0.35;

const COPY = {
  ar: {
    title: 'ثبّت HECTOR ATELIER',
    body: 'المتجر يفتح من شاشتك الرئيسية في ثانية، من غير شريط المتصفح.',
    yes: 'تثبيت',
    no: 'مش دلوقتي',
    done: 'اتثبت. أيقونة هيكتور بقت على شاشتك.',
    fail: 'التثبيت مقفول من إعدادات المتصفح دلوقتي.',
  },
  en: {
    title: 'Install HECTOR ATELIER',
    body: 'Open the store from your home screen in a second, with no browser bar.',
    yes: 'Install',
    no: 'Not now',
    done: 'Installed. The Hector mark is on your home screen.',
    fail: 'Install is blocked in your browser settings right now.',
  },
};

function read() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; }
}
function write(next) {
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) { /* private mode */ }
}

let deferredPrompt = null;
let card = null;
let shown = false;
let showTimer = null;
const blocksInstallCard = () => /^\/(?:product|cart|checkout)(?:\/|$)/.test(location.pathname);

function lang() {
  return document.documentElement.lang === 'en' ? 'en' : 'ar';
}
function copy() {
  return COPY[lang()];
}

function eligible() {
  const state = read();
  if (state.installed) return false;
  if (state.dismissedAt && Date.now() - state.dismissedAt < SNOOZE_DAYS * DAY) return false;
  if ((state.visits || 0) >= MIN_VISITS) return true;
  return engaged;
}

let engaged = false;
function watchEngagement() {
  const started = Date.now();
  const check = () => {
    const scrolled = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
    if (Date.now() - started > ENGAGE_MS && scrolled > ENGAGE_SCROLL) {
      engaged = true;
      window.removeEventListener('scroll', onScroll);
      maybeShow(600);
    }
  };
  const onScroll = () => check();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function buildCard() {
  const c = copy();
  const el = document.createElement('div');
  el.className = 'pwa';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = `
    <div class="pwa__mark" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="34" height="34" fill="none">
        <circle cx="32" cy="32" r="30.4" stroke="currentColor" stroke-width="1.1" opacity=".7"/>
        <circle cx="32" cy="32" r="26.6" stroke="currentColor" stroke-width=".5" opacity=".38"/>
        <path d="M22 17.5v29M42 17.5v29" stroke="currentColor" stroke-width="3.1"/>
        <path d="M19 17.5h6M39 17.5h6M19 46.5h6M39 46.5h6" stroke="currentColor" stroke-width="1.1"/>
        <path d="M22 32h20" stroke="currentColor" stroke-width="2.4"/>
      </svg>
    </div>
    <div class="pwa__text">
      <div class="pwa__title">${c.title}</div>
      <div class="pwa__body">${c.body}</div>
    </div>
    <div class="pwa__actions">
      <button class="pwa__yes" type="button">${c.yes}</button>
      <button class="pwa__no" type="button">${c.no}</button>
    </div>`;
  el.querySelector('.pwa__no').addEventListener('click', () => {
    write({ ...read(), dismissedAt: Date.now() });
    hide();
  });
  el.querySelector('.pwa__yes').addEventListener('click', async () => {
    if (!deferredPrompt) { hide(); return; }
    deferredPrompt.prompt();
    let outcome = 'dismissed';
    try {
      const choice = await deferredPrompt.userChoice;
      outcome = choice && choice.outcome ? choice.outcome : 'dismissed';
    } catch (e) { /* older browsers */ }
    deferredPrompt = null;
    if (outcome === 'accepted') {
      write({ ...read(), installed: true });
      toast(copy().done);
    } else {
      write({ ...read(), dismissedAt: Date.now() });
    }
    hide();
  });
  return el;
}

function toast(message) {
  if (blocksInstallCard()) return;
  const t = document.createElement('div');
  t.className = 'pwa__toast';
  t.textContent = message;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('is-on'));
  setTimeout(() => {
    t.classList.remove('is-on');
    setTimeout(() => t.remove(), 400);
  }, 4200);
}

function maybeShow(delay = 1400) {
  if (blocksInstallCard() || shown || showTimer || !deferredPrompt || !eligible()) return;
  showTimer = setTimeout(() => {
    showTimer = null;
    if (blocksInstallCard() || !deferredPrompt || !eligible()) return;
    shown = true;
    card = buildCard();
    document.body.appendChild(card);
    document.body.classList.add('pwa-open');
    requestAnimationFrame(() => card?.classList.add('is-on'));
  }, delay);
}

function hide() {
  if (!card) return;
  card.classList.remove('is-on');
  document.body.classList.remove('pwa-open');
  const el = card;
  card = null;
  setTimeout(() => el.remove(), 420);
}

export function updateInstallRoute() {
  if (!blocksInstallCard()) { maybeShow(); return; }
  if (showTimer) { clearTimeout(showTimer); showTimer = null; }
  document.querySelectorAll('.pwa,.pwa__toast').forEach((el) => el.remove());
  document.body.classList.remove('pwa-open');
  card = null;
}

export function initInstall() {
  if ('serviceWorker' in navigator) {
    const register = () => navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(() => {});
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }

  // one visit counted per browser session
  try {
    if (!sessionStorage.getItem('ha.visit')) {
      sessionStorage.setItem('ha.visit', '1');
      write({ ...read(), visits: (read().visits || 0) + 1 });
    }
  } catch (e) { /* ignore */ }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    maybeShow();
  });

  window.addEventListener('appinstalled', () => {
    write({ ...read(), installed: true });
    hide();
    toast(copy().done);
  });

  watchEngagement();
}
