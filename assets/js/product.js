/* ==========================================================================
   Product detail page + order flow (no cart: order is sent to WhatsApp)
   URL: /product.html?id=tk-001
   ========================================================================== */
import { ready, getProducts, renderCards, $, $$, esc, formatPrice, SIZES, stockFor, badgesHTML, waLink, track, toast, openModal, sizeTableHTML, icon, observeReveal } from './core.js';

const id = document.body.dataset.productId || new URLSearchParams(location.search).get('id');
const root = $('#pdp');
const st = { colour: 0, size: null, qty: 1, photo: 0 };
let p, settings, media = [];

/* ---------- Helpers ---------- */
const sizesFor = ci => stockFor(p, ci);
const stockOf = (ci, s) => Number(sizesFor(ci)[s] || 0);
const colourInStock = ci => SIZES.some(s => stockOf(ci, s) > 0);
const absUrl = path => new URL(path, settings.siteUrl || location.origin).href;

function setMeta(sel, attr, value) {
  let el = document.head.querySelector(sel);
  if (!el) { el = document.createElement('meta'); const [, k, v] = sel.match(/\[(\w+)="([^"]+)"\]/); el.setAttribute(k, v); document.head.appendChild(el); }
  el.setAttribute(attr, value);
}

/* ---------- SEO: title, description, Open Graph, structured data ---------- */
function applySEO() {
  const title = `${p.name} by ${p.brand} – ${formatPrice(p.price)} | THRIFTKULTURE`;
  const desc = `${p.name} (${p.condition}) by ${p.brand}. ${p.description} Sizes UK ${p.availableSizes.join(', ') || 'sold out'}. Order on WhatsApp, delivered across Pakistan.`.slice(0, 300);
  document.title = title;
  setMeta('meta[name="description"]', 'content', desc);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', desc);
  setMeta('meta[property="og:image"]', 'content', absUrl(p.image));
  setMeta('meta[property="og:url"]', 'content', absUrl(p.url));
  setMeta('meta[property="og:type"]', 'content', 'product');
  $('link[rel="canonical"]')?.setAttribute('href', absUrl(p.url));
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, brand: { '@type': 'Brand', name: p.brand },
    image: p.colours.flatMap(c => c.photos).map(absUrl), description: p.description,
    itemCondition: p.condition === 'Brand New' ? 'https://schema.org/NewCondition' : 'https://schema.org/UsedCondition',
    offers: { '@type': 'Offer', priceCurrency: 'PKR', price: p.price, url: absUrl(p.url), availability: p.soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' }
  });
  document.head.appendChild(ld);
}

/* ---------- Render ---------- */
function render() {
  let shopUrl = '/shop.html';
  try { shopUrl = sessionStorage.getItem('tk_shop_url') || shopUrl; } catch (e) { /* storage blocked */ }
  $('#crumbs').innerHTML = `<ol>
    <li><a href="/">Home</a></li><li><a href="${esc(shopUrl)}">Shop</a></li>
    <li><a href="/shop.html?type=${encodeURIComponent(p.type)}">${esc(p.type)}</a></li>
    <li aria-current="page">${esc(p.name)}</li></ol>`;

  const specLabels = { upper: 'Upper material', lining: 'Lining', sole: 'Sole', closure: 'Closure', heelHeight: 'Heel height', weight: 'Weight', fit: 'Fit', care: 'Care', origin: 'Origin' };
  const specs = Object.entries(p.specs || {}).filter(([, v]) => v).map(([k, v]) => `<tr><th scope="row">${esc(specLabels[k] || k)}</th><td>${esc(v)}</td></tr>`).join('');
  const condNotes = { 'Brand New': 'Unworn, straight from the box.', 'Like New': 'Worn once or twice. No visible wear.', Excellent: 'Lightly worn with minimal signs of use.', Good: 'Visible wear, fully cleaned and in great working condition.' };

  root.innerHTML = `
  <div class="gallery">
    <div class="gallery__thumbs" id="thumbs" role="tablist" aria-label="Product photos"></div>
    <div class="gallery__main" id="main-media">
      ${badgesHTML(p, { condition: false })}
      <img id="main-img" src="" alt="" width="800" height="800" fetchpriority="high">
      <button class="gallery__nav gallery__nav--prev" type="button" aria-label="Previous photo">${icon.chevLeft}</button>
      <button class="gallery__nav gallery__nav--next" type="button" aria-label="Next photo">${icon.chevRight}</button>
      <button class="gallery__expand" type="button" aria-label="View full screen">${icon.expand}</button>
    </div>
  </div>

  <div class="pdp__info">
    <p class="pdp__brand">${esc(p.brand)}</p>
    <h1>${esc(p.name)}</h1>
    <p class="pdp__sku">Code: <b>${esc(p.sku || p.id)}</b> · ${esc(p.category)} · ${esc(p.type)}</p>
    <div class="pdp__price">
      <span class="price">${formatPrice(p.price)}</span>
      ${p.onSale ? `<s class="price-old">${formatPrice(p.oldPrice)}</s><span class="save">Save ${p.discount}% (${formatPrice(p.oldPrice - p.price)})</span>` : ''}
    </div>
    <div class="cond"><span class="cond__label">${esc(p.condition)}</span><p>${esc(p.conditionNote || condNotes[p.condition] || '')}</p></div>

    ${p.colours.length > 1 ? `<div class="opt"><div class="opt__head"><h2>Colour: <span id="colour-name"></span></h2></div>
      <div class="swatches" role="radiogroup" aria-label="Colour">${p.colours.map((c, i) => `<button type="button" class="swatch" role="radio" style="--c:${esc(c.hex)}" data-colour="${i}" aria-label="${esc(c.name)}" title="${esc(c.name)}"></button>`).join('')}</div></div>` : `<p class="muted" style="margin-top:-6px">Colour: <b>${esc(p.colours[0].name)}</b></p>`}

    <div class="opt" id="size-opt">
      <div class="opt__head"><h2 id="size-h">Size (UK) <span id="size-chosen"></span></h2><button type="button" class="link" data-size-guide>${'Size guide'}</button></div>
      <div class="size-grid" id="sizes" role="radiogroup" aria-labelledby="size-h"></div>
      <p class="stock-note" id="stock-note" aria-live="polite"></p>
    </div>

    <div class="opt" id="qty-opt">
      <div class="opt__head"><h2 id="qty-h">Quantity</h2></div>
      <div class="qty" role="group" aria-labelledby="qty-h"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button><output id="qty" aria-live="polite">1</output><button type="button" data-qty="1" aria-label="Increase quantity">+</button></div>
    </div>

    <div class="pdp__ctas" id="ctas"></div>

    <div class="share"><span>Share:</span>
      <a id="share-wa" target="_blank" rel="noopener" aria-label="Share on WhatsApp">${icon.whatsapp}</a>
      <a id="share-fb" target="_blank" rel="noopener" aria-label="Share on Facebook">${icon.facebook}</a>
      <button type="button" id="share-copy" aria-label="Copy link">${icon.link}</button>
      ${navigator.share ? `<button type="button" id="share-native" aria-label="More sharing options">${icon.share}</button>` : ''}
    </div>

    <div class="perks">
      <div>${icon.truck}<p><b>Delivery in ${esc(settings.deliveryTime)}</b><span>${formatPrice(settings.deliveryCharge)} nationwide · free above ${formatPrice(settings.freeDeliveryAbove)}</span></p></div>
      <div>${icon.swap}<p><b>Easy ${esc(settings.exchangeDays)}-day size exchange</b><span>Wrong size? We'll swap it. <a class="link" href="/returns.html">Exchange policy</a></span></p></div>
      <div>${icon.shield}<p><b>Authenticity checked</b><span>Every pair is inspected and cleaned before dispatch.</span></p></div>
    </div>

    <div class="accordion">
      <details open><summary>Description</summary><div class="acc-body"><p>${esc(p.description)}</p></div></details>
      ${specs ? `<details><summary>Specifications</summary><div class="acc-body"><table class="spec-table">${specs}</table></div></details>` : ''}
      <details><summary>Delivery &amp; exchange</summary><div class="acc-body">
        <p>Orders are confirmed on WhatsApp after <b>advance payment</b>. Delivered in ${esc(settings.deliveryTime)} across Pakistan.</p>
        <p>Size exchange within ${esc(settings.exchangeDays)} days of delivery if the shoes are unworn and in original condition. <a class="link" href="/delivery.html">Delivery policy</a> · <a class="link" href="/returns.html">Exchange &amp; returns</a></p>
      </div></details>
    </div>
  </div>`;

  // Pre-select a colour that has stock
  st.colour = colourInStock(0) ? 0 : Math.max(0, p.colours.findIndex((_, i) => colourInStock(i)));
  bindInfo();
  bindGallery();
  setColour(st.colour);
  setupShare();
}

function renderSizes() {
  const ci = st.colour;
  $('#sizes').innerHTML = SIZES.filter(s => s in sizesFor(ci) || p.sizes[s] !== undefined).map(s => {
    const n = stockOf(ci, s);
    return `<button type="button" role="radio" class="size-btn${n ? '' : ' is-out'}" data-size="${s}" aria-checked="${st.size === s}" ${n ? '' : 'disabled aria-disabled="true"'} aria-label="UK ${s}${n ? '' : ', out of stock'}">${s}</button>`;
  }).join('') || '<p class="muted">No sizes listed.</p>';
  $('#size-chosen').textContent = st.size ? `· UK ${st.size}` : '';
  const n = st.size ? stockOf(ci, st.size) : 0;
  $('#stock-note').textContent = st.size ? (n <= 2 ? `Hurry, only ${n} left in UK ${st.size}` : `In stock in UK ${st.size}`) : '';
  renderQty();
  renderCTAs();
}

function renderQty() {
  const max = st.size ? stockOf(st.colour, st.size) : 1;
  st.qty = Math.min(Math.max(1, st.qty), Math.max(1, max));
  $('#qty').textContent = st.qty;
  $('[data-qty="-1"]').disabled = st.qty <= 1;
  $('[data-qty="1"]').disabled = !st.size || st.qty >= max;
}

function renderCTAs() {
  const outColour = !colourInStock(st.colour);
  const askText = `Hi THRIFTKULTURE! Is "${p.name}" (Code: ${p.sku}${p.colours.length > 1 ? ', ' + p.colours[st.colour].name : ''}) coming back in stock? My size is UK ___.`;
  $('#size-opt').hidden = p.soldOut;
  $('#qty-opt').hidden = p.soldOut || outColour;
  $('#ctas').innerHTML = (p.soldOut || outColour)
    ? `<p class="stock-note" style="margin:0">This ${p.soldOut ? 'pair is' : 'colour is'} sold out. Ask us about a restock or a similar pair.</p>
       <a class="btn btn-wa btn-lg btn-block" href="${waLink(settings, askText)}" target="_blank" rel="noopener" data-ask>${icon.whatsapp} Ask on WhatsApp</a>`
    : `<button type="button" class="btn btn-lg btn-block" id="order-now">Order Now · ${formatPrice(p.price * st.qty)}</button>
       <a class="btn btn-ghost btn-block" href="${waLink(settings, `Hi! I have a question about "${p.name}" (Code: ${p.sku}).`)}" target="_blank" rel="noopener" data-ask>${icon.whatsapp} Ask a question</a>
       <p class="field-error" id="size-error" hidden>Please select your size first.</p>`;
}

function setColour(i) {
  st.colour = i;
  if (st.size && !stockOf(i, st.size)) st.size = null;
  $$('[data-colour]').forEach(b => b.setAttribute('aria-checked', +b.dataset.colour === i));
  if ($('#colour-name')) $('#colour-name').textContent = p.colours[i].name;
  // Gallery media for this colour (+ optional video)
  media = p.colours[i].photos.map(src => ({ type: 'img', src }));
  if (p.video) media.push({ type: 'video', src: p.video, poster: media[0]?.src });
  showPhoto(0);
  $('#thumbs').innerHTML = media.map((m, k) => `<button type="button" class="thumb" role="tab" data-photo="${k}" aria-label="${m.type === 'video' ? 'Play video' : `Photo ${k + 1}`}">
    <img src="${esc(m.poster || m.src)}" alt="" loading="lazy" width="84" height="84">${m.type === 'video' ? `<span class="play">▶</span>` : ''}</button>`).join('');
  $$('.thumb').forEach(t => t.setAttribute('aria-current', +t.dataset.photo === st.photo));
  renderSizes();
}

/* ---------- Info interactions ---------- */
function bindInfo() {
  root.addEventListener('click', e => {
    const sw = e.target.closest('[data-colour]'); if (sw) setColour(+sw.dataset.colour);
    const sz = e.target.closest('[data-size]');
    if (sz && !sz.disabled) { st.size = sz.dataset.size; renderSizes(); $(`[data-size="${st.size}"]`)?.focus(); }
    const q = e.target.closest('[data-qty]');
    if (q && !q.disabled) { st.qty += +q.dataset.qty; renderQty(); renderCTAs(); }
    if (e.target.closest('[data-size-guide]')) openModal($('#size-modal'));
    if (e.target.closest('#order-now')) {
      if (!st.size) {
        $('#size-error').hidden = false;
        $('#size-opt').scrollIntoView({ behavior: 'smooth', block: 'center' });
        $('#sizes .size-btn:not(:disabled)')?.focus();
        return;
      }
      openOrder();
    }
    if (e.target.closest('[data-ask]')) track('contact', { method: 'whatsapp_product', item_id: p.id });
  });
  // Arrow keys move between sizes (radiogroup pattern)
  $('#sizes').addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const btns = $$('.size-btn:not(:disabled)', $('#sizes')); const i = btns.indexOf(document.activeElement);
    const next = btns[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length];
    if (next) { e.preventDefault(); next.click(); }
  });
}

/* ---------- Gallery: thumbnails, hover zoom, swipe, lightbox ---------- */
function showPhoto(i) {
  st.photo = (i + media.length) % media.length;
  const m = media[st.photo], box = $('#main-media');
  $('#main-media video')?.remove();
  const img = $('#main-img');
  if (m.type === 'video') {
    img.style.opacity = 0;
    const v = document.createElement('video');
    Object.assign(v, { src: m.src, poster: m.poster || '', controls: true, playsInline: true, autoplay: true, muted: true, loop: true });
    box.appendChild(v);
  } else {
    img.style.opacity = 1;
    img.src = m.src;
    img.alt = `${p.name}, ${p.colours[st.colour].name}, photo ${st.photo + 1} of ${media.length}`;
  }
  $$('.thumb').forEach(t => t.setAttribute('aria-current', +t.dataset.photo === st.photo));
  const multi = media.length > 1;
  $$('.gallery__nav').forEach(b => { b.hidden = !multi; });
}

function bindGallery() {
  const box = $('#main-media'), img = $('#main-img');
  $('#thumbs').addEventListener('click', e => { const t = e.target.closest('[data-photo]'); if (t) showPhoto(+t.dataset.photo); });
  $('.gallery__nav--prev').addEventListener('click', e => { e.stopPropagation(); showPhoto(st.photo - 1); });
  $('.gallery__nav--next').addEventListener('click', e => { e.stopPropagation(); showPhoto(st.photo + 1); });
  $('.gallery__expand').addEventListener('click', e => { e.stopPropagation(); openLightbox(); });

  // Hover zoom (mouse only)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    box.addEventListener('mousemove', e => {
      if (media[st.photo]?.type !== 'img' || e.target.closest('button')) { box.classList.remove('is-zoom'); return; }
      const r = box.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      box.classList.add('is-zoom');
    });
    box.addEventListener('mouseleave', () => box.classList.remove('is-zoom'));
  }
  // Click/tap image → full-screen lightbox
  box.addEventListener('click', e => { if (!e.target.closest('button, video')) openLightbox(); });
  swipe(box, dir => showPhoto(st.photo + dir));
}

function swipe(el, cb) {
  let x0 = null, y0 = null;
  el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) cb(dx < 0 ? 1 : -1);
    x0 = null;
  });
}

function openLightbox() {
  const photos = media.filter(m => m.type === 'img');
  if (!photos.length) return;
  const lb = $('#lightbox'), img = $('#lb-img');
  let i = Math.max(0, photos.findIndex(m => m.src === media[st.photo]?.src));
  const show = () => { img.src = photos[i].src; img.alt = `${p.name} photo ${i + 1}`; $('#lb-count').textContent = `${i + 1} / ${photos.length}`; };
  const go = d => { i = (i + d + photos.length) % photos.length; show(); };
  show();
  const onKey = e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  const prev = $('.lb-prev'), next = $('.lb-next');
  prev.hidden = next.hidden = photos.length < 2;
  prev.onclick = () => go(-1); next.onclick = () => go(1);
  document.addEventListener('keydown', onKey);
  if (!lb._swipe) { swipe(lb, d => lb._go?.(d)); lb._swipe = true; }
  lb._go = go;
  openModal(lb, { onClose: () => document.removeEventListener('keydown', onKey) });
}

/* ---------- Share ---------- */
function setupShare() {
  const url = location.href;
  $('#share-wa').href = `https://wa.me/?text=${encodeURIComponent(`Check out ${p.name} on THRIFTKULTURE: ${url}`)}`;
  $('#share-fb').href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  $('#share-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(url); toast('Link copied ✓'); }
    catch { prompt('Copy this link:', url); }
  });
  $('#share-native')?.addEventListener('click', () => navigator.share({ title: p.name, text: `${p.name} on THRIFTKULTURE`, url }).catch(() => {}));
}

/* ==========================================================================
   ORDER FLOW
   ========================================================================== */
const PHONE_RE = /^03\d{9}$/;
const normPhone = v => {
  let d = v.replace(/[^\d+]/g, '');
  if (d.startsWith('+92')) d = '0' + d.slice(3);
  else if (d.startsWith('0092')) d = '0' + d.slice(4);
  else if (d.startsWith('92') && d.length === 12) d = '0' + d.slice(2);
  return d;
};
function makeOrderId() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rnd = (crypto.getRandomValues(new Uint16Array(1))[0] % 9000) + 1000;
  return `TK-${ymd}-${rnd}`;
}

let closeOrder;
function openOrder() {
  const modal = $('#order-modal');
  $('#order-body').innerHTML = orderFormHTML();
  bindOrderForm();
  track('begin_checkout', { value: p.price * st.qty, currency: 'PKR', items: [{ item_id: p.sku, item_name: p.name, price: p.price, quantity: st.qty }] });
  closeOrder = openModal(modal);
}

function orderFormHTML() {
  const c = p.colours[st.colour];
  const colourOpts = p.colours.map((col, i) => `<option value="${i}" ${i === st.colour ? 'selected' : ''} ${colourInStock(i) ? '' : 'disabled'}>${esc(col.name)}${colourInStock(i) ? '' : ' (sold out)'}</option>`).join('');
  return `
  <form id="order-form" novalidate>
    <div class="order-item">
      <img id="o-img" src="${esc(c.photos[0])}" alt="" width="84" height="84">
      <div><h3>${esc(p.name)}</h3><small>${esc(p.brand)} · Code: ${esc(p.sku)} · ${esc(p.condition)}</small><div class="price" style="margin-top:4px">${formatPrice(p.price)} <small class="muted">each</small></div></div>
    </div>
    <div class="order-opts">
      <div class="field"><label for="o-colour">Colour</label><select id="o-colour" class="select input">${colourOpts}</select></div>
      <div class="field"><label for="o-size">Size (UK)</label><select id="o-size" class="select input"></select></div>
      <div class="field"><label for="o-qty">Qty</label><select id="o-qty" class="select input"></select></div>
    </div>

    <div class="form-grid">
      <div class="field full"><label for="o-name">Full name <span class="req">*</span></label><input id="o-name" name="name" class="input" autocomplete="name" required maxlength="80"><p class="field-error" hidden></p></div>
      <div class="field"><label for="o-phone">Phone / WhatsApp <span class="req">*</span></label><input id="o-phone" name="phone" class="input" type="tel" inputmode="tel" autocomplete="tel" placeholder="03XXXXXXXXX" required maxlength="16"><p class="field-error" hidden></p></div>
      <div class="field"><label for="o-city">City <span class="req">*</span></label><input id="o-city" name="city" class="input" list="pk-cities" autocomplete="address-level2" required maxlength="60"><p class="field-error" hidden></p></div>
      <div class="field full"><label for="o-address">Full delivery address <span class="req">*</span></label><textarea id="o-address" name="address" class="input" autocomplete="street-address" required maxlength="300" placeholder="House / flat no., street, area"></textarea><p class="field-error" hidden></p></div>
      <div class="field"><label for="o-landmark">Nearest landmark <span class="opt-tag">(optional)</span></label><input id="o-landmark" name="landmark" class="input" maxlength="100"></div>
      <div class="field"><label for="o-notes">Order notes <span class="opt-tag">(optional)</span></label><input id="o-notes" name="notes" class="input" maxlength="200"></div>
    </div>
    <datalist id="pk-cities">${['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Hyderabad', 'Bahawalpur', 'Sargodha', 'Abbottabad', 'Sukkur', 'Mardan', 'Gujrat', 'Sahiwal', 'Okara', 'Rahim Yar Khan'].map(c => `<option value="${c}">`).join('')}</datalist>

    <div class="summary" aria-live="polite">
      <h3>Order summary</h3>
      <dl id="o-summary"></dl>
    </div>

    <div class="notice" role="note">${icon.info}<p><b>Payment is required in advance.</b> After you place your order, you will be redirected to our WhatsApp, where our team will share payment details and confirm your order.</p></div>
    <div class="field" id="agree-field">
      <label class="agree check"><input type="checkbox" id="o-agree" required> <span>I understand that payment is in advance</span></label>
      <p class="field-error" hidden></p>
    </div>
    <button type="submit" class="btn btn-wa btn-lg btn-block" id="o-submit" style="margin-top:14px">${icon.whatsapp} Place order on WhatsApp</button>
  </form>`;
}

function bindOrderForm() {
  const f = $('#order-form');
  const oColour = $('#o-colour'), oSize = $('#o-size'), oQty = $('#o-qty');

  const fillSizes = () => {
    const ci = +oColour.value;
    const avail = SIZES.filter(s => stockOf(ci, s) > 0);
    if (!avail.includes(st.size)) st.size = avail[0] || null;
    oSize.innerHTML = avail.map(s => `<option value="${s}" ${s === st.size ? 'selected' : ''}>UK ${s}</option>`).join('');
    fillQty();
  };
  const fillQty = () => {
    const max = st.size ? stockOf(+oColour.value, st.size) : 1;
    st.qty = Math.min(st.qty, max) || 1;
    oQty.innerHTML = Array.from({ length: Math.max(1, Math.min(max, 10)) }, (_, i) => `<option ${i + 1 === st.qty ? 'selected' : ''}>${i + 1}</option>`).join('');
    summary();
  };
  oColour.addEventListener('change', () => { st.colour = +oColour.value; $('#o-img').src = p.colours[st.colour].photos[0]; fillSizes(); setColour(st.colour); });
  oSize.addEventListener('change', () => { st.size = oSize.value; fillQty(); renderSizes(); });
  oQty.addEventListener('change', () => { st.qty = +oQty.value; summary(); renderQty(); renderCTAs(); });
  fillSizes();

  // Validate fields as the user leaves them / fixes them
  $$('input[required], textarea[required]', f).forEach(el => {
    el.addEventListener('blur', () => { if (el.value || el.type === 'checkbox') validateField(el); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('has-error')) validateField(el); });
  });
  $('#o-agree').addEventListener('change', e => validateField(e.target));
  f.addEventListener('submit', onSubmit);
}

function totals() {
  const sub = p.price * st.qty;
  const free = settings.freeDeliveryAbove > 0 && sub >= settings.freeDeliveryAbove;
  const delivery = free ? 0 : Number(settings.deliveryCharge || 0);
  return { sub, delivery, free, total: sub + delivery };
}

function summary() {
  const t = totals();
  const left = settings.freeDeliveryAbove - t.sub;
  $('#o-summary').innerHTML = `
    <dt>${esc(p.name)} × ${st.qty}</dt><dd>${formatPrice(t.sub)}</dd>
    <dt>Delivery</dt><dd class="${t.free ? 'free' : ''}">${t.free ? 'FREE' : formatPrice(t.delivery)}</dd>
    ${!t.free && left > 0 ? `<dt style="grid-column:1/-1;font-size:.82rem">Add ${formatPrice(left)} more for free delivery</dt>` : ''}
    <dt class="total">Total</dt><dd class="total">${formatPrice(t.total)}</dd>`;
}

function validateField(el) {
  const v = el.type === 'checkbox' ? el.checked : el.value.trim();
  let msg = '';
  if (el.type === 'checkbox') { if (!v) msg = 'Please confirm that payment is made in advance.'; }
  else if (!v) msg = { 'o-name': 'Please enter your full name.', 'o-phone': 'Please enter your phone / WhatsApp number.', 'o-city': 'Please enter your city.', 'o-address': 'Please enter your full delivery address.' }[el.id];
  else if (el.id === 'o-name' && v.length < 3) msg = 'Please enter your full name.';
  else if (el.id === 'o-phone' && !PHONE_RE.test(normPhone(v))) msg = 'Enter a valid Pakistani mobile number, e.g. 03001234567 (11 digits).';
  else if (el.id === 'o-address' && v.length < 10) msg = 'Please add more detail: house no., street and area.';
  const field = el.closest('.field'), err = field.querySelector('.field-error');
  field.classList.toggle('has-error', !!msg);
  el.setAttribute('aria-invalid', !!msg);
  if (err) { err.textContent = msg; err.hidden = !msg; err.id ||= el.id + '-err'; el.setAttribute('aria-describedby', err.id); }
  return !msg;
}

function onSubmit(e) {
  e.preventDefault();
  const f = e.currentTarget, btn = $('#o-submit');
  if (btn.disabled) return; // double-click guard
  const fields = [...$$('input[required], textarea[required]', f)];
  const ok = fields.map(validateField).every(Boolean);
  if (!ok || !st.size) { fields.find(el => el.getAttribute('aria-invalid') === 'true')?.focus(); return; }

  btn.disabled = true; btn.textContent = 'Opening WhatsApp…';
  const val = id => $(id).value.trim();
  const t = totals();
  const orderId = makeOrderId();
  const colour = p.colours[st.colour].name;
  const lines = [
    "Hello THRIFTKULTURE! I'd like to place an order.",
    '',
    `Order ID: ${orderId}`,
    `Product: ${p.name} | Code: ${p.sku}`,
    `Size: UK ${st.size} | Colour: ${colour} | Qty: ${st.qty}`,
    `Subtotal: ${formatPrice(t.sub)} | Delivery: ${t.free ? 'FREE' : formatPrice(t.delivery)}`,
    `Total: ${formatPrice(t.total)}`,
    '',
    `Name: ${val('#o-name')}`,
    `Phone: ${normPhone(val('#o-phone'))}`,
    `City: ${val('#o-city')}`,
    `Address: ${val('#o-address')}`,
    val('#o-landmark') ? `Landmark: ${val('#o-landmark')}` : null,
    val('#o-notes') ? `Notes: ${val('#o-notes')}` : null,
    '',
    `Link: ${location.href}`
  ].filter(l => l !== false && l !== null && l !== undefined);
  const url = waLink(settings, lines.join('\n'));

  try { sessionStorage.setItem('tk_last_order', JSON.stringify({ orderId, url, product: p.id, at: Date.now() })); } catch (e) { /* storage blocked */ }
  track('purchase', { transaction_id: orderId, value: t.total, currency: 'PKR', items: [{ item_id: p.sku, item_name: p.name, price: p.price, quantity: st.qty, item_variant: `${colour} / UK ${st.size}` }] });

  showSuccess(orderId, url);
  // Open WhatsApp (app on mobile, WhatsApp Web on desktop). If a pop-up blocker stops it,
  // the thank-you screen's "Open WhatsApp" button is the fallback.
  const w = window.open(url, '_blank', 'noopener');
  if (!w && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) location.href = url;
}

function showSuccess(orderId, url) {
  $('#order-title').textContent = 'Order placed. Thank you!';
  $('#order-body').innerHTML = `<div class="order-success">
    <div class="tick">${icon.check}</div>
    <p class="muted" style="margin:0">Your order ID</p>
    <div class="order-id">${esc(orderId)}</div>
    <p>We've opened WhatsApp with your order details. <b>Please press “Send”</b> so our team receives it.</p>
    <ol class="steps">
      <li><span><b>Send the WhatsApp message</b> with your order ID.</span></li>
      <li><span><b>We share payment details</b> (bank transfer / JazzCash / Easypaisa).</span></li>
      <li><span><b>Pay in advance</b> and send us the payment screenshot.</span></li>
      <li><span><b>We confirm and dispatch</b>. Delivery in ${esc(settings.deliveryTime)}.</span></li>
    </ol>
    <a class="btn btn-wa btn-lg btn-block" href="${esc(url)}" target="_blank" rel="noopener">${icon.whatsapp} Open WhatsApp again</a>
    <a class="btn btn-ghost btn-block" href="/shop.html" style="margin-top:10px">Continue shopping</a>
  </div>`;
  $('#order-body').scrollTop = 0; $('#order-modal .modal__dialog').scrollTop = 0;
}

/* ---------- Related + recently viewed ---------- */
function extras(all) {
  const others = all.filter(x => x.id !== p.id);
  const score = x => (x.type === p.type ? 2 : 0) + (x.category === p.category ? 1 : 0) - (x.soldOut ? 5 : 0);
  const related = [...others].sort((a, b) => score(b) - score(a) || (b.sold || 0) - (a.sold || 0)).slice(0, 4);
  renderCards($('#related'), related);

  const key = 'tk_recent';
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
  const shown = recent.map(rid => all.find(x => x.id === rid)).filter(x => x && x.id !== p.id).slice(0, 4);
  if (shown.length) { $('#recent-wrap').hidden = false; renderCards($('#recent'), shown); }
  recent = [p.id, ...recent.filter(r => r !== p.id)].slice(0, 12);
  try { localStorage.setItem(key, JSON.stringify(recent)); } catch {}
}

/* ---------- Boot ---------- */
(async () => {
  settings = await ready;
  const all = await getProducts();
  p = all.find(x => x.id === id);
  if (!p) {
    document.title = 'Product not found | THRIFTKULTURE';
    $('#crumbs').innerHTML = '<ol><li><a href="/">Home</a></li><li><a href="/shop.html">Shop</a></li></ol>';
    root.innerHTML = `<div class="empty" style="grid-column:1/-1"><img class="empty__art" src="/assets/img/logo-mark.webp" alt="" width="120" height="120" style="border-radius:50%"><h1 style="font-size:1.8rem">This pair has walked away</h1><p>The product you're looking for isn't available any more.</p><a class="btn" href="/shop.html">Back to Shop</a></div>`;
    $('#related-wrap').hidden = true;
    return;
  }
  applySEO();
  render();
  extras(all);
  observeReveal();
  track('view_item', { value: p.price, currency: 'PKR', items: [{ item_id: p.sku, item_name: p.name, price: p.price }] });
})();

$('#size-modal-body').innerHTML = sizeTableHTML() + '<p class="muted" style="margin:14px 0 0;font-size:.9rem">Sizes vary slightly by brand. Between sizes? Go half a size up, or message us your foot length in cm.</p><p style="margin:10px 0 0"><a class="link" href="/size-guide.html">How to measure your foot →</a></p>';
