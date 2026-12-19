/* ==========================================================================
   THRIFTKULTURE: core script (loaded on every page)
   - Loads settings.json + products.json
   - Builds header, footer, announcement bar, floating buttons, search
   - Branded intro (once per visit), custom cursor, scroll reveal
   - Shared helpers (price formatting, product cards, analytics, modals)
   You normally do NOT need to edit this file: change data/*.json instead.
   ========================================================================== */

export const SIZES = ['4.5', '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11'];

/** UK ↔ EU ↔ US ↔ cm conversion (approximate; varies slightly by brand). */
export const SIZE_CHART = [
  ['4.5', '37.5', '5', '6.5', '23.5'], ['5', '38', '5.5', '7', '24.0'], ['5.5', '38.5', '6', '7.5', '24.4'],
  ['6', '39', '6.5', '8', '24.8'], ['6.5', '40', '7', '8.5', '25.2'], ['7', '40.5', '7.5', '9', '25.6'],
  ['7.5', '41', '8', '9.5', '26.0'], ['8', '42', '8.5', '10', '26.5'], ['8.5', '42.5', '9', '10.5', '27.0'],
  ['9', '43', '9.5', '11', '27.5'], ['9.5', '44', '10', '11.5', '27.9'], ['10', '44.5', '10.5', '12', '28.3'],
  ['10.5', '45', '11', '12.5', '28.8'], ['11', '46', '11.5', '13', '29.2']
];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Icons (inline SVG, no icon font needed) ---------- */
export const icon = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  chevLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  chevRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.96-3.48-.23-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.43 9.44-9.43a9.38 9.38 0 0 1 6.67 2.77 9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.8.72.7 5.8.7 12.06c0 2 .52 3.95 1.52 5.67L.6 23.6l6-1.57a11.3 11.3 0 0 0 5.43 1.38h.01c6.25 0 11.34-5.09 11.35-11.34 0-3.03-1.18-5.88-3.32-8.02"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 9V7c0-.9.6-1 1-1h2.5V2.1L14.3 2C10.7 2 10 4.6 10 6.3V9H7.5v4H10v9h4v-9h3.1l.4-4H14z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.27 0 .53.04.78.12V9.75a5.7 5.7 0 0 0-.78-.05 5.7 5.7 0 1 0 5.7 5.7V9.1a7.4 7.4 0 0 0 4.3 1.37V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.3 8.7 8.7 21.3a1 1 0 0 1-1.4 0l-4.6-4.6a1 1 0 0 1 0-1.4L15.3 2.7a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4zM7.5 10.5l2 2M10.5 7.5l2 2M13.5 4.5l2 2M4.5 13.5l2 2"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>'
};

/* ---------- Small DOM helpers ---------- */
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const esc = (str = '') => String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Rs. 4,500 formatting */
export const formatPrice = n => 'Rs. ' + Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 });

/* ---------- Data loading ---------- */
let settingsPromise, productsPromise;
export function getSettings() {
  settingsPromise ??= fetch('/data/settings.json', { cache: 'no-cache' }).then(r => r.json());
  return settingsPromise;
}
export function getProducts() {
  productsPromise ??= fetch('/data/products.json', { cache: 'no-cache' }).then(r => r.json())
    .then(data => (Array.isArray(data) ? data : data.products || []).filter(p => !p.hidden).map(normalizeProduct));
  return productsPromise;
}

/** Admin stores stock as { uk4_5: 2, uk8: 1, ... }; convert to { "4.5": 2, "8": 1 }. */
function toSizeMap(stock) {
  if (!stock) return null;
  const out = {};
  for (const [k, v] of Object.entries(stock)) out[k.replace(/^uk/i, '').replace('_', '.')] = Number(v) || 0;
  return out;
}

/** Adds computed fields so pages don't repeat the same logic. */
function normalizeProduct(p) {
  p.colours = (p.colours && p.colours.length) ? p.colours : [{ name: 'Default', hex: '#cccccc', photos: p.photos || [] }];
  p.colours.forEach(c => { c.photos = (c.photos || []).map(x => (typeof x === 'string' ? x : x?.photo)).filter(Boolean); c.sizes = toSizeMap(c.stock) || c.sizes || null; });
  p.sizes = toSizeMap(p.stock) || p.sizes || {};
  p.badges = p.badges || [];
  if (p.soldOut) { // "Mark as sold out" in admin overrides stock numbers
    p.sizes = Object.fromEntries(Object.keys(p.sizes).map(k => [k, 0]));
    p.colours.forEach(c => { if (c.sizes) c.sizes = Object.fromEntries(Object.keys(c.sizes).map(k => [k, 0])); });
  }
  const allStock = {}; // stock per size across all colours (used by filters)
  for (const c of p.colours) {
    const s = c.sizes || p.sizes;
    for (const [k, v] of Object.entries(s)) allStock[k] = (allStock[k] || 0) + Number(v || 0);
  }
  const has = b => p.badges.some(x => x.toLowerCase() === b);
  p.sold = p.salesCount ?? p.sold ?? 0;
  p.stockBySize = allStock;
  p.availableSizes = SIZES.filter(s => allStock[s] > 0);
  p.totalStock = Object.values(allStock).reduce((a, b) => a + b, 0);
  p.soldOut = p.totalStock <= 0;
  p.fewLeft = !p.soldOut && (p.totalStock <= 3 || has('few left'));
  p.onSale = !!p.oldPrice && p.oldPrice > p.price;
  p.discount = p.onSale ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  p.saleBadge = p.onSale || has('sale');
  p.isNew = has('new');
  p.url = `/p/${encodeURIComponent(p.id)}.html`;
  p.image = p.colours[0].photos[0] || '/assets/img/og-image.jpg';
  p.image2 = p.colours[0].photos[1] || p.image;
  return p;
}

/** Stock for a product + colour (falls back to product-level sizes). */
export function stockFor(p, colourIndex = 0) {
  const c = p.colours[colourIndex];
  return (c && c.sizes) || p.sizes;
}

/* ---------- Product card ---------- */
export function badgesHTML(p, { condition = true } = {}) {
  const b = [];
  if (p.soldOut) b.push('<span class="badge badge--sold">Sold Out</span>');
  if (p.isNew && !p.soldOut) b.push('<span class="badge badge--new">New</span>');
  if (p.saleBadge && !p.soldOut) b.push(`<span class="badge badge--sale">Sale${p.discount ? ` -${p.discount}%` : ''}</span>`);
  if (p.fewLeft) b.push('<span class="badge badge--few">Few Left</span>');
  p.badges.filter(x => !/^(new|sale|few left)$/i.test(x)).forEach(x => b.push(`<span class="badge">${esc(x)}</span>`));
  if (condition && p.condition) b.push(`<span class="badge badge--cond">${esc(p.condition)}</span>`);
  return `<div class="badges">${b.join('')}</div>`;
}

function sizeSummary(p) {
  if (p.soldOut) return 'Currently sold out';
  const s = p.availableSizes;
  if (s.length === 1) return `Only UK ${s[0]}`;
  return `UK ${s[0]} – ${s[s.length - 1]} · ${s.length} sizes`;
}

export function productCard(p) {
  return `<article class="card reveal${p.soldOut ? ' is-soldout' : ''}">
    <a href="${p.url}" aria-label="${esc(p.name)} by ${esc(p.brand)}, ${formatPrice(p.price)}">
      <div class="card__media skeleton">
        <img class="img-main" src="${esc(p.image)}" alt="${esc(p.name)} (${esc(p.colours[0].name)})" loading="lazy" decoding="async" width="800" height="800">
        <img class="img-alt" src="${esc(p.image2)}" alt="" aria-hidden="true" loading="lazy" decoding="async" width="800" height="800">
        ${badgesHTML(p)}
        <span class="card__cta" aria-hidden="true">${icon.arrowRight}</span>
      </div>
      <div class="card__body">
        <p class="card__brand">${esc(p.brand)}</p>
        <h3 class="card__name">${esc(p.name)}</h3>
        <div class="price-row"><span class="price">${formatPrice(p.price)}</span>${p.onSale ? `<s class="price-old">${formatPrice(p.oldPrice)}</s>` : ''}</div>
        <p class="card__sizes">${sizeSummary(p)}</p>
      </div>
    </a>
  </article>`;
}

export function skeletonCards(n = 8) {
  return Array.from({ length: n }, () => `<div class="card" aria-hidden="true"><div class="card__media skeleton"></div><div class="card__body"><div class="skel-line skeleton" style="width:40%"></div><div class="skel-line skeleton" style="width:80%"></div><div class="skel-line skeleton" style="width:50%"></div></div></div>`).join('');
}

/** Render cards into a container, then wire up image skeletons + reveal. */
export function renderCards(container, products) {
  container.innerHTML = products.map(productCard).join('');
  hydrateImages(container);
  observeReveal(container);
}

export function hydrateImages(root = document) {
  $$('.card__media.skeleton', root).forEach(m => {
    const img = m.querySelector('.img-main');
    if (!img) return;
    const done = () => { m.classList.remove('skeleton'); m.classList.add('is-loaded'); };
    if (img.complete && img.naturalWidth) done(); else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  });
}

/* ---------- Scroll reveal ---------- */
let revealObserver;
export function observeReveal(root = document) {
  const els = $$('.reveal:not(.is-in)', root);
  if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-in')); return; }
  revealObserver ??= new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); revealObserver.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  els.forEach((e, i) => { e.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`; revealObserver.observe(e); });
}

/* ---------- WhatsApp ---------- */
export function waLink(settings, text = '') {
  return `https://wa.me/${settings.whatsappNumber}${text ? '?text=' + encodeURIComponent(text) : ''}`;
}

/* ---------- Analytics (Google Analytics 4 + Meta Pixel) ---------- */
function loadAnalytics(cfg = {}) {
  if (cfg.googleAnalyticsId) {
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.googleAnalyticsId)}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', cfg.googleAnalyticsId);
  }
  if (cfg.metaPixelId) {
    /* Standard Meta Pixel bootstrap */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', cfg.metaPixelId); fbq('track', 'PageView');
  }
}
/** track('view_item' | 'begin_checkout' | 'purchase' | 'contact', {...}) */
export function track(event, params = {}) {
  try {
    if (window.gtag) gtag('event', event, params);
    if (window.fbq) {
      const map = { view_item: 'ViewContent', begin_checkout: 'InitiateCheckout', purchase: 'Purchase', contact: 'Contact', search: 'Search' };
      if (map[event]) fbq('track', map[event], { value: params.value, currency: 'PKR', content_ids: params.items?.map(i => i.item_id), search_string: params.search_term });
    }
  } catch (e) { /* analytics must never break the site */ }
}

/* ---------- Toast ---------- */
export function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('is-show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('is-show'), 2400);
}

/* ---------- Accessible modal helper ---------- */
export function openModal(modal, { onClose } = {}) {
  const prevFocus = document.activeElement;
  modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('scroll-lock');
  const focusables = () => $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', modal).filter(el => el.offsetParent !== null);
  setTimeout(() => (focusables()[0] || modal).focus(), 60);
  const onKey = e => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  const onClick = e => { if (e.target.closest('[data-close]')) close(); };
  function close() {
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('scroll-lock');
    document.removeEventListener('keydown', onKey); modal.removeEventListener('click', onClick);
    prevFocus?.focus?.(); onClose?.();
  }
  document.addEventListener('keydown', onKey); modal.addEventListener('click', onClick);
  return close;
}

export function sizeTableHTML() {
  return `<div class="size-table-wrap"><table class="size-table">
    <caption class="sr-only">Shoe size conversion chart</caption>
    <thead><tr><th scope="col">UK</th><th scope="col">EU</th><th scope="col">US Men</th><th scope="col">US Women</th><th scope="col">Foot length (cm)</th></tr></thead>
    <tbody>${SIZE_CHART.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/* ==========================================================================
   LAYOUT: header, footer, floating buttons
   ========================================================================== */
const NAV = [
  ['/', 'Home'], ['/shop.html', 'Shop'], ['/size-guide.html', 'Size Guide'],
  ['/about.html', 'About'], ['/faq.html', 'FAQs'], ['/contact.html', 'Contact']
];

function currentPath() {
  const p = location.pathname.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  return p === '' ? '/' : p;
}

function buildHeader(s) {
  const here = currentPath();
  const header = document.createElement('div');
  header.innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  ${s.announcement ? `<div class="announce" role="note">${esc(s.announcement)}</div>` : ''}
  <header class="site-header">
    <div class="wrap nav-bar">
      <a class="logo" href="/" aria-label="${esc(s.brandName)} home">
        <img src="/assets/img/logo-mark.svg" alt="" width="40" height="40">
        <span class="logo__text">THRIFT<b>KULTURE</b></span>
      </a>
      <nav class="nav" id="site-nav" aria-label="Main">
        <button class="icon-btn nav-close" type="button" aria-label="Close menu">${icon.close}</button>
        <ul>${NAV.map(([href, label]) => {
          const active = href.replace(/\.html$/, '') === here;
          return `<li><a href="${href}"${active ? ' aria-current="page"' : ''}>${label}</a></li>`;
        }).join('')}</ul>
      </nav>
      <div class="nav-actions">
        <button class="icon-btn" type="button" data-open-search aria-label="Search products">${icon.search}</button>
        <button class="icon-btn menu-btn" type="button" aria-label="Open menu" aria-controls="site-nav" aria-expanded="false">${icon.menu}</button>
      </div>
    </div>
    <div class="nav-scrim"></div>
  </header>`;
  document.body.prepend(...header.children);

  // Shrink on scroll
  const h = $('.site-header');
  const onScroll = () => {
    h.classList.toggle('is-scrolled', scrollY > 30);
    $('.to-top')?.classList.toggle('is-visible', scrollY > 700);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  const nav = $('#site-nav'), btn = $('.menu-btn'), scrim = $('.nav-scrim');
  const setMenu = open => {
    nav.classList.toggle('is-open', open); scrim.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open); document.body.classList.toggle('scroll-lock', open);
    if (open) $('a', nav).focus();
  };
  btn.addEventListener('click', () => setMenu(true));
  $('.nav-close').addEventListener('click', () => setMenu(false));
  scrim.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false); });
}

function buildFooter(s) {
  const year = new Date().getFullYear();
  const soc = s.social || {};
  const socials = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok']]
    .filter(([k]) => soc[k]).map(([k, l]) => `<a href="${esc(soc[k])}" target="_blank" rel="noopener" aria-label="${l}">${icon[k]}</a>`).join('');
  const footer = document.createElement('div');
  footer.innerHTML = `
  <section class="trust" aria-label="Why shop with us">
    <ul class="wrap">
      <li><span>${icon.shield}</span><div>Authentic Products<small>Every pair checked by hand</small></div></li>
      <li><span>${icon.truck}</span><div>Nationwide Delivery<small>${esc(s.deliveryTime)}</small></div></li>
      <li><span>${icon.swap}</span><div>Easy Exchange<small>Within ${esc(s.exchangeDays)} days</small></div></li>
      <li><span>${icon.whatsapp}</span><div>WhatsApp Support<small>${esc(s.businessHours || 'Quick replies')}</small></div></li>
    </ul>
  </section>
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div class="footer-brand">
        <a class="logo" href="/" aria-label="${esc(s.brandName)} home"><img src="/assets/img/logo-mark.svg" alt="" width="40" height="40"><span class="logo__text">THRIFT<b>KULTURE</b></span></a>
        <p><b>${esc(s.tagline)}</b> Premium footwear, hand-checked and delivered across Pakistan.</p>
        <div class="socials">${socials}</div>
      </div>
      <div><h3>Shop</h3><ul>
        <li><a href="/shop.html">All shoes</a></li>
        <li><a href="/shop.html?cat=Men">Men</a></li>
        <li><a href="/shop.html?cat=Women">Women</a></li>
        <li><a href="/shop.html?cat=Kids">Kids</a></li>
        <li><a href="/shop.html?sort=newest">New arrivals</a></li>
        <li><a href="/size-guide.html">Size guide</a></li>
      </ul></div>
      <div><h3>Help</h3><ul>
        <li><a href="/faq.html">FAQs</a></li>
        <li><a href="/delivery.html">Delivery policy</a></li>
        <li><a href="/returns.html">Exchange &amp; returns</a></li>
        <li><a href="/privacy.html">Privacy policy</a></li>
        <li><a href="/about.html">About us</a></li>
      </ul></div>
      <div><h3>Contact</h3><ul>
        <li><a href="${waLink(s)}" target="_blank" rel="noopener">WhatsApp: ${esc(s.phoneDisplay)}</a></li>
        <li><a href="tel:+${esc(s.whatsappNumber)}">Call: ${esc(s.phoneDisplay)}</a></li>
        ${s.email ? `<li><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li>` : ''}
        ${s.location ? `<li>${esc(s.location)}</li>` : ''}
      </ul></div>
    </div>
    <div class="wrap footer-bottom">
      <span>© ${year} ${esc(s.brandName)}. All rights reserved.</span>
      <span>Advance payment only (no COD) · Orders confirmed on WhatsApp</span>
    </div>
  </footer>
  <a class="fab-wa" href="${waLink(s, 'Hi THRIFTKULTURE! I have a question.')}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" data-track="contact">${icon.whatsapp}</a>
  <button class="to-top" type="button" aria-label="Back to top">${icon.arrowUp}</button>`;
  document.body.append(...footer.children);
  $('.to-top').addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  $('.fab-wa').addEventListener('click', () => track('contact', { method: 'whatsapp_fab' }));
}

/** Fill any element with data-setting="key" from settings (used in policy pages). */
function fillSettings(s) {
  const vals = {
    deliveryCharge: formatPrice(s.deliveryCharge), freeDeliveryAbove: formatPrice(s.freeDeliveryAbove),
    deliveryTime: s.deliveryTime, exchangeDays: s.exchangeDays, email: s.email, phone: s.phoneDisplay,
    location: s.location, hours: s.businessHours, tagline: s.tagline
  };
  $$('[data-setting]').forEach(el => { const v = vals[el.dataset.setting]; if (v != null) el.textContent = v; });
  $$('[data-wa]').forEach(a => { a.href = waLink(s, a.dataset.wa || ''); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-mail]').forEach(a => { a.href = `mailto:${s.email}`; });
  $$('[data-tel]').forEach(a => { a.href = `tel:+${s.whatsappNumber}`; });
  $$('[data-social]').forEach(a => { const u = s.social?.[a.dataset.social]; if (u) a.href = u; else a.hidden = true; });
}

/* ==========================================================================
   SEARCH OVERLAY (instant results by name / brand / type)
   ========================================================================== */
export function searchProducts(products, q) {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products.filter(p => {
    const hay = `${p.name} ${p.brand} ${p.type} ${p.category} ${p.sku} ${p.colours.map(c => c.name).join(' ')}`.toLowerCase();
    return terms.every(t => hay.includes(t));
  });
}

function buildSearch() {
  const panel = document.createElement('div');
  panel.className = 'search-panel';
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Search products');
  panel.innerHTML = `<div class="search-box">
      <form class="search-field" role="search" action="/shop.html">
        ${icon.search}
        <label class="sr-only" for="q-global">Search shoes</label>
        <input id="q-global" name="q" type="search" placeholder="Search by name or brand…" autocomplete="off" aria-controls="search-results">
        <button class="icon-btn" type="button" data-close-search aria-label="Close search">${icon.close}</button>
      </form>
      <div class="search-results" id="search-results" aria-live="polite"></div>
    </div>`;
  document.body.appendChild(panel);
  const input = $('input', panel), results = $('.search-results', panel);
  let close;

  const render = async () => {
    const q = input.value;
    if (!q.trim()) { results.innerHTML = '<p class="search-empty">Start typing to find your next pair.</p>'; return; }
    const list = searchProducts(await getProducts(), q);
    results.innerHTML = list.length
      ? list.slice(0, 6).map(p => `<a class="search-item" href="${p.url}"><img src="${esc(p.image)}" alt="" loading="lazy" width="58" height="58"><span><b>${esc(p.name)}</b><small>${esc(p.brand)} · ${esc(p.type)}${p.soldOut ? ' · Sold out' : ''}</small></span><span class="price">${formatPrice(p.price)}</span></a>`).join('')
        + `<a class="search-all" href="/shop.html?q=${encodeURIComponent(q)}">See all ${list.length} result${list.length > 1 ? 's' : ''} →</a>`
      : `<p class="search-empty">No shoes match “${esc(q)}”. <a class="link" href="/shop.html">Browse all shoes</a></p>`;
  };
  let t; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 120); });
  $('form', panel).addEventListener('submit', () => track('search', { search_term: input.value }));

  const open = () => {
    panel.classList.add('is-open'); document.body.classList.add('scroll-lock'); render();
    setTimeout(() => input.focus(), 50);
  };
  close = () => { panel.classList.remove('is-open'); document.body.classList.remove('scroll-lock'); };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-open-search]')) open();
    if (e.target.closest('[data-close-search]') || e.target === panel) close();
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) close();
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); }
  });
}

/* ==========================================================================
   INTRO ANIMATION: shoebox opens, shoe rises, curtain reveal.
   Plays once per browser session (sessionStorage). Doubles as loader:
   it leaves when the page has loaded, never before 1.9s or after 3s.
   ========================================================================== */
function runIntro() {
  const root = document.documentElement;
  if (!root.classList.contains('tk-intro')) return;
  try { sessionStorage.setItem('tk_intro_seen', '1'); } catch (e) { /* storage blocked */ }

  const el = document.createElement('div');
  el.className = 'intro' + (reduceMotion ? ' intro--simple' : '');
  el.setAttribute('role', 'presentation');
  el.innerHTML = `
    <div class="intro__panel intro__panel--top"></div>
    <div class="intro__panel intro__panel--bottom"></div>
    <div class="intro__stage">
      <img class="intro__mark" src="/assets/img/logo-mark.svg" alt="">
      <div class="intro__box" aria-hidden="true">
        <img class="intro__shoe" src="/assets/img/intro-shoe.svg" alt="">
        <div class="intro__lid"><img src="/assets/img/logo-mark.svg" alt=""></div>
        <div class="intro__base"><span>THRIFTKULTURE</span></div>
      </div>
      <div class="intro__word">THRIFT<b>KULTURE</b></div>
    </div>
    <div class="intro__bar" aria-hidden="true"></div>
    <button class="intro__skip" type="button">Skip intro</button>`;
  document.body.appendChild(el);
  root.classList.remove('tk-intro'); // overlay now covers the page

  const start = performance.now();
  const MIN = reduceMotion ? 700 : 1900, MAX = 3000;
  let gone = false;
  const leave = () => {
    if (gone) return; gone = true;
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), reduceMotion ? 50 : 800);
  };
  $('.intro__skip', el).addEventListener('click', leave);
  addEventListener('keydown', e => { if (e.key === 'Escape') leave(); }, { once: true });
  const whenLoaded = () => setTimeout(leave, Math.max(0, MIN - (performance.now() - start)));
  if (document.readyState === 'complete') whenLoaded(); else addEventListener('load', whenLoaded, { once: true });
  setTimeout(leave, MAX);
}

/* ==========================================================================
   CUSTOM CURSOR: desktop/fine pointers only, rAF-driven with trailing ring
   ========================================================================== */
function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || reduceMotion) return;
  const dot = document.createElement('div'); dot.className = 'tk-cursor'; dot.textContent = 'TK'; dot.setAttribute('aria-hidden', 'true');
  const ring = document.createElement('div'); ring.className = 'tk-cursor-ring'; ring.setAttribute('aria-hidden', 'true');
  document.body.append(ring, dot);
  document.body.classList.add('has-cursor', 'cursor-hidden');

  let mx = -100, my = -100, rx = -100, ry = -100, running = false;
  const loop = () => {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    if (Math.abs(mx - rx) > .1 || Math.abs(my - ry) > .1) requestAnimationFrame(loop); else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
  const INTERACTIVE = 'a, button, [role="button"], label, summary, .card, .swatch, .size-btn, .thumb, select';
  const FIELD = 'input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, [contenteditable]';

  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY; kick();
    const t = e.target;
    const inField = t.closest?.(FIELD);
    document.body.classList.toggle('cursor-hidden', !!inField);
    document.body.classList.toggle('cursor-hover', !inField && !!t.closest?.(INTERACTIVE));
  }, { passive: true });
  addEventListener('mousedown', () => document.body.classList.add('cursor-down'));
  addEventListener('mouseup', () => document.body.classList.remove('cursor-down'));
  document.addEventListener('mouseleave', () => document.body.classList.add('cursor-hidden'));
  document.addEventListener('mouseenter', () => document.body.classList.remove('cursor-hidden'));
}

/* ---------- Smooth page transition on internal links ---------- */
function initPageTransitions() {
  if (reduceMotion) return;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    if (url.href === location.href) return;
    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(() => { location.href = url.href; }, 200);
  });
  // Restore when coming back via bfcache
  addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('is-leaving'); });
}

/* ==========================================================================
   BOOT
   ========================================================================== */
export const ready = (async () => {
  document.documentElement.classList.remove('no-js');
  runIntro();
  let settings;
  try { settings = await getSettings(); }
  catch (e) {
    console.error('Could not load data/settings.json. Open the site through a web server (see README).', e);
    settings = { brandName: 'THRIFTKULTURE', whatsappNumber: '923307167113', phoneDisplay: '0330 7167113', deliveryCharge: 250, freeDeliveryAbove: 10000, deliveryTime: '3–5 working days', exchangeDays: 7, social: {}, analytics: {} };
  }
  buildHeader(settings);
  buildFooter(settings);
  buildSearch();
  fillSettings(settings);
  initCursor();
  initPageTransitions();
  observeReveal();
  loadAnalytics(settings.analytics);
  return settings;
})();
