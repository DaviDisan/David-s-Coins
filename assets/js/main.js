/* =========================================================
   David's Coins & Collectibles — site scripts
   ========================================================= */

/* ---- Business info: edit these and every matching spot on the page updates ---- */
const BUSINESS = {
  phone: '',                       // leave empty to hide phone links everywhere
  email: 'daviddisanto52@gmail.com',    // shown on the site and where inquiry forms are delivered
};

// Inquiry forms are emailed through FormSubmit (formsubmit.co). The first submission
// from a new domain sends BUSINESS.email an "Activate Form" link that must be clicked once.
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${BUSINESS.email}`;

// Bump this when photos are replaced so browsers fetch the new files
const PHOTO_VERSION = 3;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- business info ---------- */
function applyBusinessInfo() {
  const tel = '+1' + BUSINESS.phone.replace(/\D/g, '');
  $$('[data-biz="phone"]').forEach(el => {
    if (!BUSINESS.phone) { el.closest('[data-biz-row], .contact-list > div').hidden = true; return; }
    el.textContent = BUSINESS.phone; el.href = 'tel:' + tel;
  });
  $$('[data-biz="email"]').forEach(el => { el.textContent = BUSINESS.email; el.href = 'mailto:' + BUSINESS.email; });
  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
}

/* ---------- mobile nav ---------- */
function initNav() {
  const btn = $('.nav-toggle');
  const nav = $('#primary-nav');
  const close = () => { nav.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu'); };
  btn.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { close(); btn.focus(); } });
}

/* ---------- live spot prices ---------- */
const METALS = { XAU: 'Gold', XAG: 'Silver', XPT: 'Platinum', XPD: 'Palladium' };
const spot = {};       // latest price per symbol
const prevSpot = {};   // previous refresh, for direction arrows
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

async function fetchSpot() {
  const results = await Promise.allSettled(Object.keys(METALS).map(sym =>
    fetch(`https://api.gold-api.com/price/${sym}`, { cache: 'no-store' })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => [sym, Number(d.price)])
  ));
  let ok = 0;
  results.forEach(r => {
    if (r.status !== 'fulfilled' || !isFinite(r.value[1])) return;
    const [sym, price] = r.value;
    if (spot[sym] != null) prevSpot[sym] = spot[sym];
    spot[sym] = price;
    ok++;
  });
  renderSpot(ok > 0);
  updateCalc();
  updateItemPrices();
}

/* Bullion and common silver are priced as live melt value + a fixed dollar premium.
   The HTML holds a price worked out at the time of writing, used until spot loads. */
const wholeUsd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
function updateItemPrices() {
  $$('.price-tag[data-oz]').forEach(el => {
    const s = spot[el.dataset.metal];
    if (s == null) return;
    const price = Math.round(s * Number(el.dataset.oz) + Number(el.dataset.premium));
    el.textContent = wholeUsd.format(price) + (el.dataset.unit || '');
    el.title = 'Priced from today\'s spot';
  });
  updateShipBadges();
}

function renderSpot(ok) {
  const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  Object.keys(METALS).forEach(sym => {
    const price = spot[sym];
    const prev = prevSpot[sym];
    const diff = price != null && prev != null ? price - prev : 0;
    const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : '';
    const arrow = dir === 'up' ? '▲' : dir === 'down' ? '▼' : '';

    const t = $(`[data-ticker] [data-metal="${sym}"]`);
    if (t) {
      $('.p', t).textContent = price != null ? usd.format(price) : 'N/A';
      const c = $('.c', t);
      c.className = 'c ' + dir;
      c.textContent = dir ? `${arrow} ${usd.format(Math.abs(diff))}` : '';
    }

    const card = $(`[data-price-cards] [data-metal="${sym}"]`);
    if (card) {
      $('.price', card).textContent = price != null ? usd.format(price) : 'Price on request';
      $('.delta', card).innerHTML = price == null
        ? 'Live feed unavailable'
        : dir
          ? `<span class="${dir}">${arrow} ${usd.format(Math.abs(diff))}</span> since last update · ${time}`
          : `per troy oz · updated ${time}`;
    }
  });
  const status = $('[data-price-status]');
  if (status && !ok) status.textContent = 'Live prices are temporarily unavailable. Email me for today\'s numbers.';
}

/* ---------- melt calculator ---------- */
function updateCalc() {
  const out = $('[data-calc-value]');
  if (!out) return;
  const [sym, oz] = $('#calc-item').value.split('|');
  const qty = Math.max(0, parseInt($('#calc-qty').value, 10) || 0);
  out.textContent = spot[sym] != null ? usd.format(spot[sym] * Number(oz) * qty) : '—';
}
function initCalc() {
  const form = $('[data-calc]');
  if (!form) return;
  form.addEventListener('input', updateCalc);
  form.addEventListener('submit', e => e.preventDefault());
}

/* ---------- inventory gallery ---------- */
const imgPath = name => `assets/img/photos/${name}.jpg?v=${PHOTO_VERSION}`;

function initGallery() {
  const cards = $$('.coin-card');
  cards.forEach(card => {
    const { front, back } = card.dataset;
    const badge = $('.badge', card);
    const title = $('h3', card).textContent;
    // aligned photos are 960×1200 (portrait) or 1280×960 (data-wide)
    const [w, h] = 'wide' in card.dataset ? [1280, 960] : [960, 1200];

    const media = document.createElement('button');
    media.className = 'media';
    media.type = 'button';
    media.setAttribute('aria-label', `View ${title} larger`);
    media.innerHTML = `
      <img class="front" src="${imgPath(front)}" alt="${title}, front" loading="lazy" width="${w}" height="${h}">
      <img class="back" src="${imgPath(back)}" alt="" loading="lazy" width="${w}" height="${h}">
      <span class="flip-hint" aria-hidden="true">Hover to flip</span>`;

    const body = document.createElement('div');
    body.className = 'body';
    body.append(badge.cloneNode(true), ...$$('h3, p', card));
    const actions = document.createElement('div');
    actions.className = 'card-actions';
    actions.innerHTML = `
      <button class="btn btn-primary btn-sm" type="button" data-add-cart="${front}">Add to cart</button>
      <button class="btn-link" type="button" data-inquire="Buying from inventory" data-item="${title}">Inquire</button>`;
    const ship = document.createElement('span');
    ship.className = 'ship-badge';
    body.insertBefore(ship, $('.price-tag', body)?.nextSibling || null);
    body.append(actions);

    card.prepend(media);
    card.append(body);

    // the whole card opens the detail panel; Enter/Space work when it has focus
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.setAttribute('aria-label', `${title}: show photos, market prices and melt value`);
    card.addEventListener('click', e => { if (!e.target.closest('[data-inquire], [data-add-cart]')) openViewer(card); });
    card.addEventListener('keydown', e => {
      if (e.target !== card || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      openViewer(card);
    });
  });
  updateShipBadges();
  // touch devices can't hover; change hint text
  if (matchMedia('(hover: none)').matches) $$('.flip-hint').forEach(h => (h.textContent = 'Tap to view'));

  // filters
  $$('.chip-btn').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    $$('.chip-btn').forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    cards.forEach(c => (c.hidden = f !== 'all' && c.dataset.cat !== f));
  }));
}

/* ---------- viewer dialog ---------- */
let viewerCard = null;
function openViewer(card) {
  const dlg = $('[data-viewer]');
  viewerCard = card;
  $('[data-viewer-title]', dlg).textContent = $('h3', card).textContent;
  $('[data-viewer-desc]', dlg).textContent = $('.body p', card).textContent;
  $('[data-viewer-badge]', dlg).textContent = $('.body .badge', card).textContent;
  const priceEl = $('[data-viewer-price]', dlg);
  if (priceEl) priceEl.textContent = cardPrice(card);
  const labels = (card.dataset.labels || 'Front,Back').split(',');
  $$('.seg button', dlg).forEach((b, i) => (b.textContent = labels[i]));
  setSide('front');
  dlg.showModal();
  dlg.scrollTop = 0;
  renderMarket(card);
  renderCart();
}

/* ---------- free shipping ---------- */
const FREE_SHIP_MIN = 100;
const priceNumber = card => Number((cardPrice(card).match(/[\d,.]+/) || ['0'])[0].replace(/,/g, ''));
function shippingText(price) {
  return price >= FREE_SHIP_MIN ? 'Free shipping'
    : `Add ${wholeUsd.format(Math.ceil(FREE_SHIP_MIN - price))} more for free shipping`;
}
function updateShipBadges() {
  $$('.coin-card').forEach(card => {
    const b = $('.ship-badge', card);
    if (!b) return;
    const free = priceNumber(card) >= FREE_SHIP_MIN;
    b.textContent = free ? 'Free shipping' : 'Free shipping on $100+ orders';
    b.classList.toggle('is-free', free);
  });
}

/* ---------- market panel inside the viewer ---------- */
let marketChart = null;
const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function renderMarket(card) {
  const box = $('[data-market]');
  if (!box || typeof MARKET === 'undefined') return;
  const m = MARKET[card.dataset.front];
  if (marketChart) { marketChart.destroy(); marketChart = null; }
  if (!m) { box.innerHTML = ''; return; }

  const price = priceNumber(card);
  // melt uses the live feed when it has loaded, otherwise the dated Kitco constant
  const ref = m.metal === 'XAU' ? GOLD_SPOT : SILVER_SPOT;
  const liveSpot = m.metal ? spot[m.metal] : null;
  const spotPrice = liveSpot ?? ref.price;
  const spotLabel = liveSpot != null
    ? `${m.metal === 'XAU' ? 'Spot gold' : 'Spot silver'} ${usd.format(liveSpot)}/oz as of ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} (gold-api.com live feed)`
    : `${m.metal === 'XAU' ? 'Spot gold' : 'Spot silver'} ${usd.format(ref.price)}/oz as of ${ref.asOf} (${ref.source})`;
  const melt = m.metal ? m.oz * spotPrice : 0;

  const rows = [['My price', price], ...m.rows];
  if (melt) rows.push(['Melt value', melt]);

  box.innerHTML = `
    <p class="ship-line ${price >= FREE_SHIP_MIN ? 'is-free' : ''}">${shippingText(price)}</p>
    <h4>Market prices <span>${m.grade}</span></h4>
    <table class="market-table">
      <tbody>${rows.map(([k, v]) => `<tr${k === 'My price' ? ' class="mine"' : ''}><th scope="row">${k}</th><td>${usd.format(v)}</td></tr>`).join('')}</tbody>
    </table>
    ${rows.length > 1 ? '<div class="market-chart"><canvas aria-label="Bar chart comparing my price with market prices and melt value"></canvas></div>' : ''}
    ${m.metal ? `
      <div class="melt">
        <div><span>Melt value</span><strong>${usd.format(melt)}</strong></div>
        <div><span>My price</span><strong>${usd.format(price)}</strong></div>
        <div><span>Premium over melt</span><strong>${Math.round(price / melt * 100)}%</strong></div>
      </div>
      <p class="spot-line">${spotLabel}. ${m.oz} troy oz of ${m.metal === 'XAU' ? 'gold' : 'silver'}.</p>`
      : '<p class="spot-line">No precious metal content, so there is no melt floor for this coin.</p>'}
    <p class="pricing-note">${PRICING_NOTE}</p>
    <p class="source-line">Source: ${m.source}</p>`;

  const canvas = $('canvas', box);
  if (!canvas || typeof Chart === 'undefined') return;
  const ink = cssVar('--ink') || '#111', brass = cssVar('--brass') || '#8A6414', muted = cssVar('--muted') || '#5E5E5E';
  marketChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: rows.map(r => r[0]),
      datasets: [{ data: rows.map(r => Math.round(r[1] * 100) / 100), backgroundColor: rows.map(r => r[0] === 'My price' ? brass : r[0] === 'Melt value' ? '#9AA0A6' : ink), borderRadius: 2 }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false,
      plugins: {
        legend: { display: false },
        title: { display: true, text: 'My price vs. market (USD)', color: ink, font: { size: 13, weight: '600' } },
        tooltip: { callbacks: { label: c => usd.format(c.parsed.x) } },
      },
      scales: {
        x: { beginAtZero: true, title: { display: true, text: 'Price (USD)', color: muted }, ticks: { color: muted, callback: v => '$' + v }, grid: { color: 'rgba(128,128,128,.15)' } },
        y: { ticks: { color: ink, font: { size: 11 } }, grid: { display: false } },
      },
    },
  });
}
function setSide(side) {
  const dlg = $('[data-viewer]');
  const img = $('[data-viewer-img]', dlg);
  const title = $('h3', viewerCard).textContent;
  img.src = imgPath(viewerCard.dataset[side]);
  img.alt = `${title}, ${$(`.seg button[data-side="${side}"]`, dlg).textContent.toLowerCase()}`;
  $$('.seg button', dlg).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
}
function initViewer() {
  const dlg = $('[data-viewer]');
  if (!dlg) return;
  $$('.seg button', dlg).forEach(b => b.addEventListener('click', () => setSide(b.dataset.side)));
  $('[data-viewer-close]', dlg).addEventListener('click', () => dlg.close());
  const inquireBtn = $('[data-viewer-inquire]', dlg);
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn-primary btn-block viewer-add';
  addBtn.dataset.addCart = '';
  addBtn.textContent = 'Add to cart';
  inquireBtn.before(addBtn);
  inquireBtn.classList.replace('btn-primary', 'btn-secondary');
  $('[data-viewer-inquire]', dlg).addEventListener('click', () => {
    dlg.close();
    openInquiry('Buying from inventory', $('h3', viewerCard).textContent, cardPrice(viewerCard));
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // backdrop click
}

/* ---------- quick inquiry dialog ---------- */
const INQUIRY_TITLES = {
  'Buying from inventory': 'Inquire to buy',
  'Selling coins or bullion': 'Get an offer on your coins',
  'Free appraisal': 'Request a free appraisal',
  'Estate / large collection': 'Discuss a collection',
  'Collector supplies': 'Ask about supplies',
  'Looking for a specific coin': 'Send me your wish list',
};
const INQUIRY_PROMPTS = {
  'Selling coins or bullion': 'What do you have? Include dates, quantities, and any grading. Email photos of both sides after sending.',
  'Free appraisal': 'Describe the coins you\'d like appraised. Email photos of the front and back after sending.',
  'Estate / large collection': 'Roughly how many coins, and what types?',
  'Collector supplies': 'Which supplies and how many?',
  'Looking for a specific coin': 'Which coin, grade, and budget are you looking for?',
};

const cardPrice = card => $('.price-tag', card)?.textContent.trim() || '';

function openInquiry(topic = 'General question', item = '', price = '') {
  const dlg = $('[data-inquiry]');
  const form = $('form', dlg);
  form.dataset.fromCart = '';
  form.elements.topic.value = topic;
  form.elements.item.value = price ? `${item} (listed at ${price})` : item;
  $('[data-inq-title]', dlg).textContent = item ? `Inquire: ${item}` : (INQUIRY_TITLES[topic] || 'Ask me anything');
  const msg = form.elements.message;
  msg.value = !item ? ''
    : price ? `Hi, I'd like to buy the ${item} listed at ${price}. Is it still available, and what would shipping be?`
    : `Hi, I'm interested in the ${item}. Is it still available, and what's the price with shipping?`;
  msg.placeholder = INQUIRY_PROMPTS[topic] || 'What can I help with?';
  $$('.err', form).forEach(e => (e.textContent = ''));
  $$('[aria-invalid]', form).forEach(i => i.removeAttribute('aria-invalid'));
  resetForm(form);
  dlg.showModal();
  form.elements.name.focus();
}

function initInquiry() {
  const dlg = $('[data-inquiry]');
  $('[data-inquiry-close]', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-inquire]');
    if (btn) openInquiry(btn.dataset.inquire, btn.dataset.item || '', btn.dataset.item ? cardPrice(btn.closest('.coin-card')) : '');
  });
}

/* ---------- forms (emailed via FormSubmit) ---------- */
function setStatus(form, text, kind) {
  let status = $('.form-status', form);
  if (!status) { status = document.createElement('p'); status.setAttribute('role', 'status'); form.append(status); }
  status.className = `form-status ${kind}`;
  status.innerHTML = text;
}

// Back to a fresh, editable form (used when the quick-inquiry dialog reopens)
function resetForm(form) {
  form.classList.remove('is-sent');
  $('.form-status', form)?.remove();
  const btn = $('button[type="submit"]', form);
  btn.disabled = false;
  btn.textContent = btn.dataset.label || btn.textContent;
}

async function sendForm(form) {
  const f = form.elements;
  const item = f.item?.value || '';
  const payload = {
    name: f.name.value.trim(),
    email: f.email.value.trim(),
    phone: f.phone.value.trim() || 'n/a',
    topic: f.topic.value,
    ...(item && { item }),
    message: f.message.value.trim() || '(no message)',
    page: location.pathname,
    _subject: item ? `Website inquiry: ${item}` : `Website inquiry: ${f.topic.value}`,
    _replyto: f.email.value.trim(),
    _template: 'table',
    _captcha: 'false',
    _honey: f._honey?.value || '',
  };
  const res = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || `HTTP ${res.status}`);
}

function initForms() {
  const rules = {
    name: v => v.trim() ? '' : 'Please enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email like name@example.com.',
  };
  $$('[data-contact]').forEach(form => {
    const check = input => {
      const msg = rules[input.name]?.(input.value) ?? '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      const err = document.getElementById(input.getAttribute('aria-describedby'));
      if (err) err.textContent = msg;
      return !msg;
    };
    Object.keys(rules).forEach(n => form.elements[n].addEventListener('blur', e => check(e.target)));

    const btn = $('button[type="submit"]', form);
    btn.dataset.label = btn.textContent;

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (btn.disabled) return;
      const bad = Object.keys(rules).map(n => form.elements[n]).filter(i => !check(i));
      if (bad.length) { bad[0].focus(); return; }

      btn.disabled = true;
      btn.textContent = 'Sending…';
      $('.form-status', form)?.remove();
      try {
        await sendForm(form);
        if (form.dataset.fromCart) { saveCart([]); renderCart(); }
        form.reset();
        form.classList.add('is-sent');
        btn.textContent = 'Sent';
        setStatus(form, 'Thanks, your message was sent. I\'ll reply by email.', 'ok');
      } catch {
        btn.disabled = false;
        btn.textContent = btn.dataset.label;
        setStatus(form, `Sorry, your message didn't go through. Please try again, or email me directly at <a href="mailto:${BUSINESS.email}">${BUSINESS.email}</a>.`, 'error');
      }
    });
  });
}

/* ---------- cart ----------
   Kept in localStorage so it follows the visitor between pages.
   "Inquire to buy all" sends one inquiry listing every coin and the total. */
const CART_KEY = 'dcc-cart';
function loadCart() {
  try { const v = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); return Array.isArray(v) ? v : []; }
  catch { return []; }
}
function saveCart(items) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch { /* storage blocked: cart lasts for this page only */ }
  cartMemory = items;
}
let cartMemory = loadCart();
const getCart = () => cartMemory;

// prices on bullion move with spot, so use the card's current price when the coin is on this page
function cartItemsWithLivePrices() {
  return getCart().map(it => {
    const card = $(`.coin-card[data-front="${it.id}"]`);
    return card ? { ...it, price: priceNumber(card), label: cardPrice(card) } : it;
  });
}

function addToCart(card) {
  const id = card.dataset.front;
  if (getCart().some(it => it.id === id)) { openCart(); return; }
  saveCart([...getCart(), { id, title: $('h3', card).textContent, price: priceNumber(card), label: cardPrice(card) }]);
  renderCart();
  openCart();
}
function removeFromCart(id) { saveCart(getCart().filter(it => it.id !== id)); renderCart(); }

function initCart() {
  // header button
  const actions = $('.header-actions');
  if (actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cart-btn';
    b.dataset.cartOpen = '';
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg><span class="cart-label">Cart</span><span class="cart-count" data-cart-count>0</span>';
    actions.prepend(b);
  }
  // cart panel
  const dlg = document.createElement('dialog');
  dlg.className = 'cart';
  dlg.dataset.cart = '';
  dlg.setAttribute('aria-labelledby', 'cart-title');
  dlg.innerHTML = `
    <div class="cart-inner">
      <button class="viewer-close" type="button" data-cart-close aria-label="Close cart"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h3 id="cart-title">Your cart</h3>
      <div data-cart-body></div>
    </div>`;
  document.body.append(dlg);
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-cart-close]')) dlg.close();
    const rm = e.target.closest('[data-remove]');
    if (rm) removeFromCart(rm.dataset.remove);
    if (e.target.closest('[data-cart-inquire]')) { dlg.close(); inquireCart(); }
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-cart-open]')) openCart();
    const add = e.target.closest('[data-add-cart]');
    if (add) {
      const card = add.dataset.addCart ? $(`.coin-card[data-front="${add.dataset.addCart}"]`) : viewerCard;
      if (card) { $('[data-viewer]')?.close(); addToCart(card); }
    }
  });
  // another tab changed the cart
  addEventListener('storage', e => { if (e.key === CART_KEY) { cartMemory = loadCart(); renderCart(); } });
  renderCart();
}

function openCart() { renderCart(); $('[data-cart]').showModal(); }

function renderCart() {
  const items = cartItemsWithLivePrices();
  const total = items.reduce((s, it) => s + (it.price || 0), 0);
  $$('[data-cart-count]').forEach(el => (el.textContent = items.length));
  $$('[data-cart-open]').forEach(b => b.setAttribute('aria-label', `Cart, ${items.length} item${items.length === 1 ? '' : 's'}`));
  // card buttons reflect what's already in the cart
  $$('[data-add-cart]').forEach(b => {
    const id = b.dataset.addCart || viewerCard?.dataset.front;
    const inCart = items.some(it => it.id === id);
    b.textContent = inCart ? 'In cart ✓' : 'Add to cart';
    b.classList.toggle('is-in-cart', inCart);
  });
  const body = $('[data-cart-body]');
  if (!body) return;
  if (!items.length) {
    body.innerHTML = `<p class="cart-empty">Your cart is empty. Add coins from the <a href="inventory.html">inventory</a>.</p>
      <p class="cart-ship">FREE shipping on orders over ${wholeUsd.format(FREE_SHIP_MIN)}.</p>`;
    return;
  }
  const qualifies = total >= FREE_SHIP_MIN;
  body.innerHTML = `
    <ul class="cart-list">${items.map(it => `
      <li><span class="cart-name">${it.title}</span><span class="cart-price">${it.label || wholeUsd.format(it.price)}</span>
        <button class="cart-remove" type="button" data-remove="${it.id}" aria-label="Remove ${it.title}">Remove</button></li>`).join('')}
    </ul>
    <div class="cart-total"><span>Total (${items.length} item${items.length === 1 ? '' : 's'})</span><strong>${wholeUsd.format(total)}</strong></div>
    <p class="cart-ship ${qualifies ? 'is-free' : ''}">${qualifies ? '✓ You qualify for FREE shipping.' : `Add ${wholeUsd.format(Math.ceil(FREE_SHIP_MIN - total))} more to qualify for FREE shipping.`}</p>
    <div class="cart-progress" aria-hidden="true"><span style="width:${Math.min(100, Math.round(total / FREE_SHIP_MIN * 100))}%"></span></div>
    <button class="btn btn-primary btn-block" type="button" data-cart-inquire>Inquire to buy all</button>
    <p class="cart-note">Sends me one message listing every coin and the total. I'll confirm availability and send payment details by email.</p>`;
}

function inquireCart() {
  const items = cartItemsWithLivePrices();
  if (!items.length) return;
  const total = items.reduce((s, it) => s + (it.price || 0), 0);
  const free = total >= FREE_SHIP_MIN;
  openInquiry('Buying from inventory');
  const dlg = $('[data-inquiry]');
  const form = $('form', dlg);
  form.dataset.fromCart = '1';
  form.elements.item.value = `Cart: ${items.length} coin${items.length === 1 ? '' : 's'}, total ${wholeUsd.format(total)}${free ? ' (free shipping)' : ''}`;
  $('[data-inq-title]', dlg).textContent = `Inquire to buy ${items.length} coin${items.length === 1 ? '' : 's'}`;
  form.elements.message.value = `Hi, I'd like to buy these:\n${items.map(it => `- ${it.title}: ${it.label || wholeUsd.format(it.price)}`).join('\n')}\nTotal: ${wholeUsd.format(total)}${free ? ' (qualifies for free shipping)' : ''}\nAre they all still available?`;
}

/* ---------- boot ---------- */
applyBusinessInfo();
initNav();
initGallery();
initViewer();
initInquiry();
initCart();
initCalc();
initForms();
fetchSpot();
setInterval(() => { if (!document.hidden) fetchSpot(); }, 60_000);
