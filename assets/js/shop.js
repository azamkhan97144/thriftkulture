/* ==========================================================================
   Shop page: size filter (core), category/type/brand/colour/condition/price
   filters, sorting and instant search. Filter state lives in the URL, so it
   survives "Back" from a product page and links can be shared.
   ========================================================================== */
import { ready, getProducts, renderCards, skeletonCards, $, $$, esc, formatPrice, SIZES
  , searchProducts, track } from './core.js';

const grid = $('#grid'), countEl = $('#result-count'), activeEl = $('#active-filters'), panel = $('#filters');
const LIST_KEYS = ['size', 'cat', 'type', 'brand', 'colour', 'cond'];
const LABELS = { size: 'UK', cat: '', type: '', brand: '', colour: '', cond: '' };
const CONDITION_ORDER = ['Brand New', 'Like New', 'Excellent', 'Good'];

grid.innerHTML = skeletonCards(8);

let products = [], bounds = { min: 0, max: 0 };
const state = { size: new Set(), cat: new Set(), type: new Set(), brand: new Set(), colour: new Set(), cond: new Set(), min: null, max: null, sort: 'featured', q: '' };

/* ---------- URL <-> state ---------- */
function readURL() {
  const u = new URLSearchParams(location.search);
  LIST_KEYS.forEach(k => { state[k] = new Set((u.get(k) || '').split(',').map(s => s.trim()).filter(Boolean)); });
  state.min = u.has('min') ? Number(u.get('min')) : null;
  state.max = u.has('max') ? Number(u.get('max')) : null;
  state.sort = u.get('sort') || 'featured';
  state.q = u.get('q') || '';
}
function writeURL() {
  const u = new URLSearchParams();
  LIST_KEYS.forEach(k => { if (state[k].size) u.set(k, [...state[k]].join(',')); });
  if (state.min != null && state.min > bounds.min) u.set('min', state.min);
  if (state.max != null && state.max < bounds.max) u.set('max', state.max);
  if (state.sort !== 'featured') u.set('sort', state.sort);
  if (state.q) u.set('q', state.q);
  const url = location.pathname + (u.toString() ? '?' + u.toString().replace(/%2C/g, ',') : '');
  try {
    history.replaceState(null, '', url);
    sessionStorage.setItem('tk_shop_url', url); // used by product breadcrumbs
  } catch (e) { /* storage or history blocked (e.g. private mode): filters still work */ }
}

/* ---------- Filtering ---------- */
const colourFamily = c => c.name.split('/')[0].trim();

function matches(p, skip) {
  if (skip !== 'size' && state.size.size && ![...state.size].some(s => p.stockBySize[s] > 0)) return false;
  if (skip !== 'cat' && state.cat.size && !state.cat.has(p.category)) return false;
  if (skip !== 'type' && state.type.size && !state.type.has(p.type)) return false;
  if (skip !== 'brand' && state.brand.size && !state.brand.has(p.brand)) return false;
  if (skip !== 'colour' && state.colour.size && !p.colours.some(c => state.colour.has(colourFamily(c)))) return false;
  if (skip !== 'cond' && state.cond.size && !state.cond.has(p.condition)) return false;
  if (skip !== 'price') {
    if (state.min != null && p.price < state.min) return false;
    if (state.max != null && p.price > state.max) return false;
  }
  if (state.q && !searchProducts([p], state.q).length) return false;
  return true;
}

const SORTERS = {
  featured: (a, b) => (b.isNew - a.isNew) || ((b.sold || 0) - (a.sold || 0)),
  newest: (a, b) => new Date(b.dateAdded) - new Date(a.dateAdded),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  bestsellers: (a, b) => (b.sold || 0) - (a.sold || 0)
};

function results() {
  const list = products.filter(p => matches(p));
  const sorter = SORTERS[state.sort] || SORTERS.featured;
  // Sold-out pairs always go to the end
  return list.sort((a, b) => (a.soldOut - b.soldOut) || sorter(a, b));
}

/* ---------- Build the filter panel from the data ---------- */
function uniq(arr) { return [...new Set(arr)].filter(Boolean); }

function checkGroup(key, title, values) {
  return `<fieldset class="f-group" data-group="${key}"><legend class="sr-only">${title}</legend><h3 aria-hidden="true">${title}</h3><div class="check-list">
    ${values.map(v => `<label class="check"><input type="checkbox" data-key="${key}" value="${esc(v)}"><span>${esc(v)}</span><span class="count" data-count="${key}:${esc(v)}"></span></label>`).join('')}
  </div></fieldset>`;
}

function buildPanel() {
  const cats = uniq(['Men', 'Women', 'Unisex', 'Kids', ...products.map(p => p.category)]).filter(c => products.some(p => p.category === c));
  const types = uniq(products.map(p => p.type)).sort();
  const brands = uniq(products.map(p => p.brand)).sort();
  const conds = CONDITION_ORDER.filter(c => products.some(p => p.condition === c)).concat(uniq(products.map(p => p.condition)).filter(c => !CONDITION_ORDER.includes(c)));
  const colours = [];
  products.forEach(p => p.colours.forEach(c => { const f = colourFamily(c); if (!colours.some(x => x.name === f)) colours.push({ name: f, hex: c.hex }); }));
  bounds = { min: Math.floor(Math.min(...products.map(p => p.price)) / 500) * 500, max: Math.ceil(Math.max(...products.map(p => p.price)) / 500) * 500 };

  $('#filter-body').innerHTML = `
    <div class="f-group" data-group="size" role="group" aria-labelledby="f-size-h">
      <h3 id="f-size-h">Size (UK)</h3>
      <div class="size-grid">${SIZES.map(s => `<button type="button" class="size-btn" data-key="size" value="${s}" aria-pressed="false" aria-label="UK ${s}">${s}</button>`).join('')}</div>
    </div>
    ${checkGroup('cat', 'Category', cats)}
    ${checkGroup('type', 'Type', types)}
    <div class="f-group" data-group="price">
      <h3>Price range</h3>
      <div class="price-range">
        <div class="dual-range"><div class="track"><span></span></div>
          <input type="range" id="r-min" min="${bounds.min}" max="${bounds.max}" step="100" aria-label="Minimum price">
          <input type="range" id="r-max" min="${bounds.min}" max="${bounds.max}" step="100" aria-label="Maximum price">
        </div>
        <div class="range-inputs">
          <div><label for="p-min">Min (Rs.)</label><input id="p-min" type="number" inputmode="numeric" min="0" step="100"></div><span aria-hidden="true">–</span>
          <div><label for="p-max">Max (Rs.)</label><input id="p-max" type="number" inputmode="numeric" min="0" step="100"></div>
        </div>
      </div>
    </div>
    ${checkGroup('brand', 'Brand', brands)}
    <div class="f-group" data-group="colour" role="group" aria-labelledby="f-col-h">
      <h3 id="f-col-h">Colour</h3>
      <div class="swatches">${colours.map(c => `<button type="button" class="swatch" style="--c:${esc(c.hex)}" data-key="colour" value="${esc(c.name)}" aria-pressed="false" aria-label="${esc(c.name)}" title="${esc(c.name)}"></button>`).join('')}</div>
    </div>
    ${checkGroup('cond', 'Condition', conds)}`;

  // Toggle buttons (sizes, colours) and checkboxes
  panel.addEventListener('click', e => {
    const b = e.target.closest('button[data-key]');
    if (!b) return;
    const set = state[b.dataset.key];
    set.has(b.value) ? set.delete(b.value) : set.add(b.value);
    update();
  });
  panel.addEventListener('change', e => {
    const c = e.target.closest('input[type=checkbox][data-key]');
    if (!c) return;
    const set = state[c.dataset.key];
    c.checked ? set.add(c.value) : set.delete(c.value);
    update();
  });

  // Price controls (sliders + number inputs kept in sync)
  const rMin = $('#r-min'), rMax = $('#r-max'), pMin = $('#p-min'), pMax = $('#p-max');
  const fromSlider = () => {
    let a = +rMin.value, b = +rMax.value;
    if (a > b) [a, b] = [b, a];
    state.min = a; state.max = b; update();
  };
  rMin.addEventListener('input', fromSlider); rMax.addEventListener('input', fromSlider);
  const fromInput = () => {
    state.min = pMin.value === '' ? null : Math.max(0, +pMin.value);
    state.max = pMax.value === '' ? null : +pMax.value;
    update();
  };
  pMin.addEventListener('change', fromInput); pMax.addEventListener('change', fromInput);
}

/* ---------- Sync UI with state ---------- */
function syncPanel() {
  $$('button[data-key]', panel).forEach(b => b.setAttribute('aria-pressed', state[b.dataset.key].has(b.value)));
  $$('input[type=checkbox][data-key]', panel).forEach(c => { c.checked = state[c.dataset.key].has(c.value); });
  const lo = state.min ?? bounds.min, hi = state.max ?? bounds.max;
  $('#r-min').value = lo; $('#r-max').value = hi;
  $('#p-min').value = state.min ?? ''; $('#p-max').value = state.max ?? '';
  $('#p-min').placeholder = bounds.min; $('#p-max').placeholder = bounds.max;
  const span = bounds.max - bounds.min || 1;
  const bar = $('.dual-range .track span');
  bar.style.left = ((Math.min(lo, hi) - bounds.min) / span * 100) + '%';
  bar.style.right = (100 - (Math.max(lo, hi) - bounds.min) / span * 100) + '%';

  // Facet counts (how many shoes you'd get if you tick that box)
  ['cat', 'type', 'brand', 'cond'].forEach(key => {
    const base = products.filter(p => matches(p, key));
    $$(`[data-count^="${key}:"]`, panel).forEach(el => {
      const v = el.dataset.count.slice(key.length + 1);
      const n = base.filter(p => ({ cat: p.category, type: p.type, brand: p.brand, cond: p.condition }[key] === v)).length;
      el.textContent = n;
    });
  });
  // Grey-out sizes with no stock under the other filters
  const sizeBase = products.filter(p => matches(p, 'size'));
  $$('.size-btn[data-key="size"]', panel).forEach(b => {
    const has = sizeBase.some(p => p.stockBySize[b.value] > 0);
    b.classList.toggle('is-out', !has && !state.size.has(b.value));
    b.title = has ? '' : 'No shoes in this size with the current filters';
  });

  $('#sort').value = state.sort;
  if (document.activeElement !== $('#q')) $('#q').value = state.q;
}

function activePills() {
  const pills = [];
  LIST_KEYS.forEach(k => state[k].forEach(v => pills.push([k, v, (LABELS[k] ? LABELS[k] + ' ' : '') + v])));
  if (state.min != null || state.max != null) pills.push(['price', '', `${formatPrice(state.min ?? bounds.min)} – ${formatPrice(state.max ?? bounds.max)}`]);
  if (state.q) pills.push(['q', '', `“${state.q}”`]);
  activeEl.innerHTML = pills.map(([k, v, label]) => `<span class="pill">${esc(label)}<button type="button" data-remove="${k}" data-value="${esc(v)}" aria-label="Remove filter ${esc(label)}">×</button></span>`).join('')
    + (pills.length > 1 ? '<button type="button" class="btn-text" data-clear>Clear all</button>' : '');
  return pills.length;
}

function countText(n) {
  const shoes = `${n} ${n === 1 ? 'shoe' : 'shoes'}`;
  if (!state.size.size) return `<span>${shoes}</span>`;
  const sizes = [...state.size].sort((a, b) => a - b).join(', ');
  return `<span>${shoes}</span> in UK ${esc(sizes)}`;
}

function update() {
  writeURL();
  syncPanel();
  const list = results();
  const nActive = activePills();
  countEl.innerHTML = countText(list.length);
  $('#filter-count').textContent = nActive ? `(${nActive})` : '';
  $('#apply-count').textContent = list.length;
  if (!list.length) {
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1">
      <img class="empty__art" src="/assets/img/logo-mark.webp" alt="" width="120" height="120" style="border-radius:50%">
      <h3>No shoes match ${state.size.size ? `UK ${esc([...state.size].join(', '))}` : 'these filters'} right now</h3>
      <p>New pairs drop every week. Try another size, remove a filter, or ask us on WhatsApp and we'll find it for you.</p>
      <p><button type="button" class="btn btn-jade" data-clear>Clear filters</button> <a class="btn btn-ghost" href="/shop.html">View all products</a></p>
    </div>`;
  } else {
    renderCards(grid, list);
  }
}

/* ---------- Toolbar: search, sort, clear, mobile panel ---------- */
let qTimer;
$('#q').addEventListener('input', e => {
  clearTimeout(qTimer);
  qTimer = setTimeout(() => { state.q = e.target.value.trim(); update(); if (state.q) track('search', { search_term: state.q }); }, 150);
});
$('#q').closest('form').addEventListener('submit', e => e.preventDefault());
$('#sort').addEventListener('change', e => { state.sort = e.target.value; update(); });

function clearAll() {
  LIST_KEYS.forEach(k => state[k].clear());
  state.min = state.max = null; state.q = ''; $('#q').value = '';
  update();
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-clear]')) clearAll();
  const r = e.target.closest('[data-remove]');
  if (r) {
    const k = r.dataset.remove;
    if (k === 'price') state.min = state.max = null;
    else if (k === 'q') state.q = '';
    else state[k].delete(r.dataset.value);
    update();
  }
});

// Mobile slide-up panel
const scrim = $('#scrim');
const setPanel = open => {
  panel.classList.toggle('is-open', open); scrim.classList.toggle('is-open', open);
  document.body.classList.toggle('scroll-lock', open && innerWidth <= 960);
  $('#filter-toggle').setAttribute('aria-expanded', open);
  if (open) panel.focus();
};
$('#filter-toggle').addEventListener('click', () => setPanel(true));
$$('[data-close-filters]').forEach(b => b.addEventListener('click', () => setPanel(false)));
scrim.addEventListener('click', () => setPanel(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('is-open')) setPanel(false); });

/* ---------- Boot ---------- */
(async () => {
  await ready;
  products = await getProducts();
  readURL();
  buildPanel();
  update();
  // Page heading reflects a single category, e.g. "Women's shoes"
  if (state.cat.size === 1) {
    const c = [...state.cat][0];
    $('#shop-title').textContent = { Men: "Men's shoes", Women: "Women's shoes", Kids: 'Kids shoes', Unisex: 'Unisex shoes' }[c] || c;
  }
})();
addEventListener('popstate', () => { readURL(); update(); });
