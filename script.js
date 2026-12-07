/* MotoOlam — frontend mantig'i. Tokenlar bu faylda YO'Q: buyurtma /api/order orqali serverga yuboriladi. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const ALL = PRODUCTS, byId = (id) => ALL.find((p) => String(p.id) === String(id));
const SUBS = { moto: ['sport','street','classic','cruiser','touring','offroad'], scooter: ['electric','petrol','city','sport','maxi'], kick: ['electric','regular','adult','kids'] };
const CATIMG = { moto: 'photo_43', scooter: 'photo_21', kick: 'photo_5' };
const state = { lang: store.get('lang', 'uz'), theme: store.get('theme', 'dark'), cat: 'moto', sub: 'all', q: '', sort: 'def',
  cart: store.get('cart', []).filter((i) => byId(i.id)), user: store.get('user', null), mq: 1, mid: null };
if (!I18N[state.lang]) state.lang = 'uz';

/* ---------- ikonkalar ---------- */
const P = {
  logo: '<path d="M4 18l4-10 4 6 4-6 4 10"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 002 1.6h8.2a2 2 0 002-1.5L21 8H6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  moon: '<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', star: '<path fill="currentColor" d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/>',
  check: '<path d="M5 13l4 4L19 7"/>', phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
  telegram: '<path d="M21 4L3 11l5 2 2 6 3-4 5 4z"/><path d="M8 13l9-6"/>', instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
  pin: '<path d="M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  truck: '<path d="M2 6h11v10H2zM13 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', wallet: '<path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 7l2-3h12"/><circle cx="16.5" cy="13.5" r="1"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>', helmet: '<path d="M3 16a9 9 0 0118 0v3H9z"/><path d="M9 19v-5h12M13 8v6"/>',
  gloves: '<path d="M7 21v-6l-2-3V7a1.5 1.5 0 013 0v3V4a1.5 1.5 0 013 0v6V5a1.5 1.5 0 013 0v5V7a1.5 1.5 0 013 0v8l-2 6z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>', charger: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
};
const svg = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[n]}</svg>`;

/* ---------- tarjima va formatlash ---------- */
const t = (k, v = {}) => String((I18N[state.lang] && I18N[state.lang][k]) ?? I18N.uz[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const fmt = (n) => n.toLocaleString('en-US').replace(/,/g, ' ') + ' ' + t('p.som');
const isAcc = (p) => p.cat === 'acc';
const pName = (p) => isAcc(p) ? t('acc.' + p.sub) : p.name;
const pSub = (p) => isAcc(p) ? t('s.acc') : t(`s.${p.cat}.${p.sub}`);
const pDesc = (p) => isAcc(p) ? t('accd.' + p.sub) : t(`d.${p.cat}.${p.sub}`);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2400); }

/* ---------- mahsulot kartasi ---------- */
const pic = (p, cls = '') => isAcc(p) ? `<span class="ico">${svg(p.icon, 'class="ico"')}</span>` : `<img src="${p.img}" alt="${esc(p.name)}" loading="lazy" width="400" height="300">`;
function card(p) {
  const specs = isAcc(p) ? '' : `<div class="mini"><span>${p.speed} ${t('p.kmh')}</span><span>${p.power} ${t('p.kw')}</span><span>${p.year}</span></div>`;
  return `<article class="card">
    <button class="pic" data-act="details" data-id="${p.id}" aria-label="${t('p.details')}: ${esc(pName(p))}">${pic(p)}${isAcc(p) ? '' : `<span class="rate">${svg('star')}${p.rating}</span>`}</button>
    <div class="cbody"><span class="sub">${esc(pSub(p))}</span><h3>${esc(pName(p))}</h3><p class="d">${esc(pDesc(p))}</p>${specs}
    <div class="price">${fmt(p.price)}<small>${t('p.sample')}</small></div>
    <div class="acts"><button class="btn btn-ghost" data-act="details" data-id="${p.id}">${t('p.details')}</button><button class="btn" data-act="add" data-id="${p.id}">${t('p.add')}</button></div></div></article>`;
}

/* ---------- render ---------- */
function renderCats() {
  $('#cats').innerHTML = Object.keys(SUBS).map((c) => `<button class="cat" data-act="cat" data-id="${c}"><img src="assets/images/${CATIMG[c]}.jpg" alt="" loading="lazy"><div><h3>${t('nav.' + c)}</h3><p>${t('cat.' + c + '.d')}</p><b>${t('cat.count', { n: PRODUCTS.filter((p) => p.cat === c).length })}</b></div></button>`).join('');
}
function renderFeatured() {
  const g = (ids) => ids.map((i) => card(byId(i))).join('');
  $('#gPopular').innerHTML = g(FEATURED.popular); $('#gNew').innerHTML = g(FEATURED.new); $('#gBest').innerHTML = g(FEATURED.best);
}
function renderAdv() {
  const ic = ['truck', 'shield', 'wallet', 'chat'];
  $('#adv').innerHTML = ic.map((n, i) => `<div class="advc">${svg(n)}<h3>${t(`adv.${i + 1}.t`)}</h3><p>${t(`adv.${i + 1}.d`)}</p></div>`).join('');
}
function renderCatalog(animate) {
  $('#tabs').innerHTML = Object.keys(SUBS).map((c) => `<button class="tab ${c === state.cat && !state.q ? 'on' : ''}" role="tab" data-act="tab" data-id="${c}">${t('nav.' + c)}</button>`).join('');
  $('#chips').innerHTML = state.q ? '' : [`<button class="chip ${state.sub === 'all' ? 'on' : ''}" data-act="chip" data-id="all">${t('f.all')}</button>`]
    .concat(SUBS[state.cat].map((s) => `<button class="chip ${state.sub === s ? 'on' : ''}" data-act="chip" data-id="${s}">${t(`s.${state.cat}.${s}`)}</button>`)).join('');
  const q = state.q.trim().toLowerCase();
  let list = q ? PRODUCTS.filter((p) => [p.name, pSub(p), pDesc(p)].join(' ').toLowerCase().includes(q))
               : PRODUCTS.filter((p) => p.cat === state.cat && (state.sub === 'all' || p.sub === state.sub));
  if (state.sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
  if (state.sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
  if (state.sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  $('#found').textContent = list.length ? t('f.found', { n: list.length }) : '';
  const g = $('#grid');
  g.innerHTML = list.length ? list.map(card).join('') : `<p class="empty">${t('f.none')}</p>`;
  if (animate) { g.classList.remove('swap'); void g.offsetWidth; g.classList.add('swap'); }
}
function cartTotals() { return state.cart.reduce((a, i) => ({ n: a.n + i.qty, sum: a.sum + i.qty * byId(i.id).price }), { n: 0, sum: 0 }); }
function renderCart() {
  const { n, sum } = cartTotals();
  $('#cartCount').textContent = n; $('#cartCount').style.display = n ? '' : 'none';
  $('#cartTotal').textContent = fmt(sum); $('#btnCheckout').disabled = !n;
  $('#cartList').innerHTML = n ? state.cart.map((i) => { const p = byId(i.id);
    return `<div class="line"><div class="th">${isAcc(p) ? svg(p.icon) : `<img src="${p.img}" alt="">`}</div>
      <div><h4>${esc(pName(p))}</h4><div class="price">${fmt(p.price * i.qty)}</div>
      <div class="qty"><button data-act="minus" data-id="${p.id}" aria-label="−">−</button><span>${i.qty}</span><button data-act="plus" data-id="${p.id}" aria-label="+">+</button></div></div>
      <button class="rm" data-act="rm" data-id="${p.id}" aria-label="${t('cart.remove')}" title="${t('cart.remove')}">${svg('trash')}</button></div>`; }).join('')
    : `<p class="empty">${t('cart.empty')}</p>`;
  if ($('#mOrder').classList.contains('open')) renderOrderSummary();
}
function renderProduct() {
  const p = byId(state.mid); if (!p) return;
  const rows = isAcc(p) ? '' : `<table class="specs"><tr><td>${t('p.type')}</td><td>${esc(pSub(p))}</td></tr><tr><td>${t('p.speed')}</td><td>${p.speed} ${t('p.kmh')}</td></tr><tr><td>${t('p.power')}</td><td>${p.power} ${t('p.kw')}</td></tr><tr><td>${t('p.year')}</td><td>${p.year}</td></tr><tr><td>${t('p.rating')}</td><td>${p.rating} / 5</td></tr></table>`;
  $('#pBody').innerHTML = `<div class="pdet"><div class="pic">${pic(p)}</div><div><span class="sub">${esc(pSub(p))}</span><h2>${esc(pName(p))}</h2><p class="muted">${esc(pDesc(p))}</p>
    ${isAcc(p) ? '' : `<h3 style="font-size:14px;margin-top:14px">${t('p.specs')}</h3>`}${rows}
    <div class="price">${fmt(p.price * state.mq)}<small>${t('p.sample')}</small></div>
    <div class="buy"><div class="qty"><button data-act="mminus" aria-label="−">−</button><span>${state.mq}</span><button data-act="mplus" aria-label="+">+</button></div><button class="btn" data-act="madd">${t('p.add')}</button></div></div></div>`;
}
function renderOrderSummary() {
  const { n, sum } = cartTotals();
  $('#oProd').value = state.cart.map((i) => `${pName(byId(i.id))} × ${i.qty}`).join('\n');
  $('#oQty').value = `${n} ${t('p.pcs')}`; $('#oTotal').textContent = fmt(sum);
}
function applyStatic() {
  const L = state.lang; document.documentElement.lang = L === 'uzc' ? 'uz-Cyrl' : L; $('#lang').value = L;
  $$('[data-i18n]').forEach((e) => (e.textContent = t(e.dataset.i18n)));
  $$('[data-ph]').forEach((e) => (e.placeholder = t(e.dataset.ph)));
  $$('[data-aria]').forEach((e) => { e.setAttribute('aria-label', t(e.dataset.aria)); e.title = t(e.dataset.aria); });
  $$('[data-icon]').forEach((e) => (e.innerHTML = svg(e.dataset.icon)));
  document.title = 'MotoOlam — ' + t('hero.badge'); updateTheme(); updateUser();
}
function renderAll() { applyStatic(); renderCats(); renderFeatured(); renderAdv(); renderCatalog(false); renderCart(); if ($('#mProduct').classList.contains('open')) renderProduct(); }

/* ---------- tema, foydalanuvchi ---------- */
function updateTheme() { document.documentElement.dataset.theme = state.theme; $('#btnTheme').innerHTML = svg(state.theme === 'dark' ? 'sun' : 'moon'); }
function updateUser() { $('#regLabel').textContent = state.user ? state.user.first : t('ui.register'); }

/* ---------- modallar ---------- */
const open = (id) => { $(id).classList.add('open'); document.body.style.overflow = 'hidden'; };
const close = (el) => { el.classList.remove('open'); if (!$('.ov.open')) document.body.style.overflow = ''; };
const closeAll = () => $$('.ov.open').forEach(close);

/* ---------- savatcha amallari ---------- */
function addToCart(id, qty = 1) {
  const it = state.cart.find((i) => String(i.id) === String(id));
  if (it) it.qty = Math.min(99, it.qty + qty); else state.cart.push({ id, qty: Math.min(99, qty) });
  store.set('cart', state.cart); renderCart(); toast(`${t('p.added')}: ${pName(byId(id))}`);
}
function setQty(id, d) {
  const it = state.cart.find((i) => String(i.id) === String(id)); if (!it) return;
  it.qty = Math.min(99, Math.max(1, it.qty + d)); store.set('cart', state.cart); renderCart();
}
function removeFromCart(id) { state.cart = state.cart.filter((i) => String(i.id) !== String(id)); store.set('cart', state.cart); renderCart(); }

/* ---------- navigatsiya ---------- */
function setCat(c) { state.cat = c; state.sub = 'all'; state.q = ''; $('#q').value = ''; renderCatalog(true); }
const goto = (sel) => $(sel).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });

document.addEventListener('click', (e) => {
  const nav = e.target.closest('[data-nav]');
  if (nav) { const k = nav.dataset.nav; if (SUBS[k]) setCat(k); $$('#menu a').forEach((a) => a.classList.toggle('on', a.dataset.nav === k)); $('#menu').classList.remove('open'); }
  const a = e.target.closest('[data-act]');
  if (a) { const id = a.dataset.id; switch (a.dataset.act) {
    case 'add': addToCart(id); break;
    case 'details': state.mid = id; state.mq = 1; renderProduct(); open('#mProduct'); break;
    case 'plus': setQty(id, 1); break; case 'minus': setQty(id, -1); break; case 'rm': removeFromCart(id); break;
    case 'mplus': state.mq = Math.min(99, state.mq + 1); renderProduct(); break;
    case 'mminus': state.mq = Math.max(1, state.mq - 1); renderProduct(); break;
    case 'madd': addToCart(state.mid, state.mq); closeAll(); break;
    case 'cat': setCat(id); goto('#catalog'); break;
    case 'tab': setCat(id); break;
    case 'chip': state.sub = id; renderCatalog(true); break;
  } }
  const x = e.target.closest('[data-close]'); if (x) close(x.closest('.ov'));
  if (e.target.classList.contains('ov')) close(e.target);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const o = $$('.ov.open').pop(); if (o) close(o); } });

$('#btnBurger').onclick = () => $('#menu').classList.toggle('open');
$('#btnCart').onclick = () => open('#mCart');
$('#btnSearch').onclick = () => { goto('#catalog'); setTimeout(() => $('#q').focus({ preventScroll: true }), 350); };
$('#btnTheme').onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; store.set('theme', state.theme); updateTheme(); };
$('#lang').onchange = (e) => { state.lang = e.target.value; store.set('lang', state.lang); renderAll(); };
$('#q').oninput = (e) => { state.q = e.target.value; renderCatalog(true); };
$('#sort').onchange = (e) => { state.sort = e.target.value; renderCatalog(true); };
$('#btnCheckout').onclick = () => { if (!state.cart.length) return; close($('#mCart')); renderOrderSummary(); $('#oErr').textContent = ''; open('#mOrder'); };
$('#btnReg').onclick = () => {
  if (state.user) { if (confirm(t('r.logout'))) { state.user = null; store.set('user', null); updateUser(); } return; }
  open('#mReg');
};

/* ---------- validatsiya ---------- */
const phoneLocal = (v) => { const d = String(v).replace(/\D/g, ''); return d.length === 12 && d.startsWith('998') ? d.slice(3) : d.length === 9 ? d : null; };
const phoneFmt = (l) => `+998 ${l.slice(0, 2)} ${l.slice(2, 5)} ${l.slice(5, 7)} ${l.slice(7)}`;
function mark(form, name, msg) { const f = form.elements[name].closest('.fld'); f.classList.toggle('bad', !!msg); const em = $('em', f); if (em) em.textContent = msg || ''; return !msg; }
$$('form input, form textarea').forEach((i) => i.addEventListener('input', () => i.closest('.fld')?.classList.remove('bad')));

/* ---------- buyurtma yuborish ---------- */
$('#fOrder').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, v = (n) => f.elements[n].value.trim(), err = $('#oErr'); err.textContent = '';
  if (!state.cart.length) { err.textContent = t('e.cart'); return; }
  const okName = mark(f, 'name', v('name').split(/\s+/).filter((w) => w.length > 1).length >= 2 ? '' : t('e.name'));
  const lp = phoneLocal(v('phone')), okPhone = mark(f, 'phone', lp ? '' : t('e.phone'));
  const okAddr = mark(f, 'address', v('address').length >= 5 ? '' : t('e.addr'));
  if (!(okName && okPhone && okAddr)) return;
  const btn = $('#oSend'); btn.disabled = true; btn.textContent = t('o.sending');
  const payload = { name: v('name'), phone: phoneFmt(lp), address: v('address'), payment: f.elements.payment.value, note: v('note'), website: v('website'),
    items: state.cart.map((i) => ({ id: i.id, qty: i.qty })), lang: state.lang };
  try {
    const res = await fetch('/api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    let data = {}; try { data = await res.json(); } catch {}
    if (res.ok && data.ok === true) {
      state.cart = []; store.set('cart', []); renderCart(); f.reset(); closeAll(); open('#mDone');
    } else err.textContent = t('e.send');          // muvaffaqiyat faqat server ok:true qaytarsagina ko'rsatiladi
  } catch { err.textContent = t('e.net'); }
  finally { btn.disabled = false; btn.textContent = t('o.send'); }
});

/* ---------- ro'yxatdan o'tish (DEMO) ---------- */
$('#fReg').addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target, v = (n) => f.elements[n].value.trim();
  const c = v('contact'), okC = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c) || !!phoneLocal(c), pw = f.elements.pass.value;
  const r = [mark(f, 'first', v('first').length >= 2 ? '' : t('r.first.e')), mark(f, 'last', v('last').length >= 2 ? '' : t('r.last.e')),
    mark(f, 'contact', okC ? '' : t('r.contact.e')), mark(f, 'pass', pw.length >= 8 && /\p{L}/u.test(pw) && /\d/.test(pw) ? '' : t('r.pass.e')),
    mark(f, 'pass2', pw && pw === f.elements.pass2.value ? '' : t('r.pass2.e'))];
  if (r.includes(false)) return;
  state.user = { first: v('first'), last: v('last'), contact: c };            // parol HECH QAYERDA saqlanmaydi
  store.set('user', state.user); updateUser(); f.reset(); closeAll(); toast(t('r.ok', { n: state.user.first }));
});

renderAll();
})();
