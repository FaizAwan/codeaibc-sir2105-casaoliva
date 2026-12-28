const SITE = {"name": "CasaOliva", "formTitle": "Hamper order", "formSelectLabel": "Delivery", "defaultSummary": "Tell us where the crate is going. We confirm stock and delivery before anything is charged."};
const ITEMS = [{"id": "oil-500", "tag": "Olive Oil", "name": "First Press Oil 500ml", "desc": "Picual olives, pressed within a day of picking.", "price": 18, "img": "assets/oil.jpg"}, {"id": "olives-jar", "tag": "Preserves", "name": "Manzanilla Olives", "desc": "Brined with orange peel and wild fennel.", "price": 9, "img": "assets/olives.jpg"}, {"id": "honey-jar", "tag": "Honey", "name": "Orange-Blossom Honey", "desc": "Raw, unfiltered, from hives above Xàtiva.", "price": 12, "img": "assets/honey.jpg"}, {"id": "cheese-wedge", "tag": "Cheese", "name": "Aged Manchego Wedge", "desc": "Twelve months in the cave, cut to order.", "price": 16, "img": "assets/cheese.jpg"}, {"id": "saffron-tin", "tag": "Spice", "name": "La Mancha Saffron 1g", "desc": "Hand-picked threads, enough for a winter of paella.", "price": 14, "img": "assets/saffron.jpg"}, {"id": "almonds-bag", "tag": "Nuts", "name": "Marcona Almonds 250g", "desc": "Roasted in olive oil with smoked salt.", "price": 11, "img": "assets/almonds.jpg"}];
const BUILD = {"capacity": 8, "budget": 0, "wrapPrice": 6, "wrapLabel": "Linen gift wrap + note", "fullMsg": "The crate is full — eight spaces, no more", "addedMsg": "added to the crate", "emptyHint": "Add your first item to the crate.", "fullHint": "A full crate. Beautifully balanced.", "summaryLabel": "Hamper", "cats": [{"id": "oils", "label": "Oils & Preserves"}, {"id": "sweet", "label": "Sweet"}, {"id": "savoury", "label": "Savoury"}], "items": [{"id": "oil-500", "cat": "oils", "name": "First Press Oil 500ml", "desc": "Picual, peppery finish", "price": 18, "img": "assets/oil.jpg"}, {"id": "olives-jar", "cat": "oils", "name": "Manzanilla Olives", "desc": "Orange peel & fennel brine", "price": 9, "img": "assets/olives.jpg"}, {"id": "honey-jar", "cat": "sweet", "name": "Orange-Blossom Honey", "desc": "Raw & unfiltered", "price": 12, "img": "assets/honey.jpg"}, {"id": "almonds-bag", "cat": "sweet", "name": "Marcona Almonds 250g", "desc": "Olive-oil roasted", "price": 11, "img": "assets/almonds.jpg"}, {"id": "cheese-wedge", "cat": "savoury", "name": "Aged Manchego Wedge", "desc": "12 months, cut to order", "price": 16, "img": "assets/cheese.jpg"}, {"id": "saffron-tin", "cat": "savoury", "name": "La Mancha Saffron 1g", "desc": "Hand-picked threads", "price": 14, "img": "assets/saffron.jpg"}]};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const eur = n => '€' + Math.round(n).toLocaleString('en-US');

/* nav */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60), {passive:true});
$('#burger').onclick = () => $('#nav-links').classList.toggle('open');
$$('#nav-links a').forEach(a => a.onclick = () => $('#nav-links').classList.remove('open'));

/* pinned hero scroll-zoom */
const heroPin = $('.hero-pin'), heroImg = $('#hero-img'), heroText = $('#hero-text'),
      heroShade = $('#hero-shade'), heroMeta = $('#hero-meta');
let ticking = false;
function heroZoom(){
  const total = Math.max(1, heroPin.offsetHeight - innerHeight);
  const p = Math.min(1, Math.max(0, scrollY / total));
  heroImg.style.transform = `scale(${1.02 + p * 0.55})`;
  heroImg.style.objectPosition = `center ${62 - p * 14}%`;
  const fade = Math.max(0, 1 - p * 1.9);
  heroText.style.opacity = fade;
  heroText.style.transform = `translateY(${-p * 90}px)`;
  heroMeta.style.opacity = fade;
  heroShade.style.background = `linear-gradient(180deg,rgba(8,8,8,${.55 + p*.3}),rgba(8,8,8,${.08 + p*.35}) 38%,rgba(8,8,8,.92) 90%)`;
  ticking = false;
}
addEventListener('scroll', () => { if(!ticking){ ticking = true; requestAnimationFrame(heroZoom); } }, {passive:true});
heroZoom();

/* reveal */
const io = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold:.12});
$$('.reveal').forEach(el => io.observe(el));

/* toast */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

/* cart + drawer */
const cart = new Map();
let cartHook = null;
function cartCount(){ return [...cart.values()].reduce((s,i) => s + i.qty, 0); }
function cartTotal(){ return [...cart.values()].reduce((s,i) => s + i.price * i.qty, 0); }
function renderCart(bump){
  const badge = $('#cart-badge');
  badge.textContent = cartCount();
  if(bump){ badge.classList.add('bump'); setTimeout(() => badge.classList.remove('bump'), 340); }
  $('#drawer-total').textContent = eur(cartTotal());
  $('#drawer-empty').style.display = cart.size ? 'none' : 'block';
  $('#drawer-order').disabled = !cart.size;
  $('#drawer-list').innerHTML = [...cart.entries()].map(([key,i]) => `
    <li>${i.img ? `<img src="${i.img}" alt="">` : ''}
      <div class="d-info"><b>${i.name}</b><span>${i.price ? eur(i.price) + ' each' : 'On request'}</span></div>
      <div class="stepper">
        <button data-dec="${key}" aria-label="Less">−</button><span>${i.qty}</span>
        <button data-inc="${key}" aria-label="More">+</button>
      </div>
      <b>${i.price ? eur(i.price * i.qty) : '—'}</b>
    </li>`).join('');
  $$('[data-inc]').forEach(b => b.onclick = () => changeQty(b.dataset.inc, 1));
  $$('[data-dec]').forEach(b => b.onclick = () => changeQty(b.dataset.dec, -1));
  syncRailButtons();
}
function changeQty(key, d){
  const i = cart.get(key); if(!i) return;
  if(cartHook && cartHook(key, d) === false) return;
  i.qty += d;
  if(i.qty <= 0) cart.delete(key);
  renderCart(false);
}
function addToCart(key, item, silent){
  if(cart.has(key)) cart.get(key).qty++;
  else cart.set(key, {...item, qty:1});
  renderCart(true);
  if(!silent) toast(item.name + ' added');
}
const drawer = $('#drawer'), shade = $('#drawer-shade');
function openDrawer(o){ drawer.classList.toggle('on', o); shade.classList.toggle('on', o); }
$('#cart-btn').onclick = () => openDrawer(true);
$('#drawer-close').onclick = () => openDrawer(false);
shade.onclick = () => openDrawer(false);
addEventListener('keydown', e => { if(e.key === 'Escape') openDrawer(false); });
$('#drawer-order').onclick = () => {
  const lines = [SITE.name + ' — Order / Enquiry',
    ...[...cart.values()].map(i => `${i.qty} × ${i.name}${i.price ? ' — ' + eur(i.price * i.qty) : ''}`),
    'Total: ' + eur(cartTotal()) + ' (demo prices)'];
  open('https://wa.me/923012481127?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your order');
};

/* rail */
$('#rail').innerHTML = ITEMS.map(i => `
  <article class="rail-card">
    <div class="img-wrap"><img src="${i.img}" alt="${i.name}" loading="lazy" draggable="false"></div>
    <div class="rc-body"><span class="rc-tag">${i.tag}</span><h3>${i.name}</h3><p>${i.desc}</p>
      <div class="rc-foot"><span>${i.price ? eur(i.price) : 'Reference'}<small>${i.price ? 'demo price' : 'tap + to enquire'}</small></span>
      <button class="add-btn" data-rail="${i.id}" aria-label="Add ${i.name}">+</button></div>
    </div>
  </article>`).join('');
function syncRailButtons(){
  $$('[data-rail]').forEach(b => {
    const inCart = cart.has(b.dataset.rail);
    b.classList.toggle('added', inCart);
    b.textContent = inCart ? '✓' : '+';
  });
}
$$('[data-rail]').forEach(b => b.onclick = () => {
  const i = ITEMS.find(x => x.id === b.dataset.rail);
  addToCart(i.id, {name:i.name, price:i.price, img:i.img});
});
const rail = $('#rail');
$('#rail-next').onclick = () => rail.scrollBy({left:430, behavior:'smooth'});
$('#rail-prev').onclick = () => rail.scrollBy({left:-430, behavior:'smooth'});
let dragging = false, startX = 0, startScroll = 0;
rail.addEventListener('pointerdown', e => { dragging = true; startX = e.clientX; startScroll = rail.scrollLeft; rail.classList.add('dragging'); });
addEventListener('pointermove', e => { if(dragging) rail.scrollLeft = startScroll - (e.clientX - startX); });
addEventListener('pointerup', () => { dragging = false; rail.classList.remove('dragging'); });

/* booking / enquiry form */
let summaryText = '';
function setSummary(t){ summaryText = t; const el = $('#book-summary'); if(el) el.textContent = t; }
const dateInput = $('#f-date');
if(dateInput) dateInput.min = new Date().toISOString().split('T')[0];
$('#book-form').addEventListener('submit', e => {
  e.preventDefault();
  const lines = [SITE.name + ' — ' + SITE.formTitle,
    'Name: ' + $('#f-name').value,
    'Date: ' + $('#f-date').value,
    SITE.formSelectLabel + ': ' + $('#f-select').value];
  if(summaryText) lines.push(summaryText);
  if(cart.size) lines.push('Items: ' + [...cart.values()].map(i => `${i.qty} × ${i.name}`).join(', ') + ' — ' + eur(cartTotal()));
  open('https://wa.me/923012481127?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp — nothing is confirmed until we reply');
});
renderCart(false);

/* ---- box builder core ---- */
var boxReady = false;
const box = new Map(); /* id -> qty */
let activeCat = BUILD.cats[0].id;
function boxUnits(){ return [...box.values()].reduce((s,q) => s + q, 0); }
function boxTotal(){
  let t = [...box.entries()].reduce((s,[id,q]) => s + BUILD.items.find(i => i.id === id).price * q, 0);
  if($('#wrap-toggle').checked) t += BUILD.wrapPrice;
  return t;
}
function renderBuildItems(){
  $('#build-list').innerHTML = BUILD.items.filter(i => i.cat === activeCat).map(i => `
    <article class="item-row">
      <img src="${i.img}" alt="${i.name}" loading="lazy">
      <div class="item-info"><h3>${i.name}</h3><p>${i.desc}</p></div>
      <span class="item-price">${eur(i.price)}</span>
      <button class="add-btn ${box.has(i.id) ? 'added' : ''}" data-build="${i.id}" aria-label="Add ${i.name}">${box.has(i.id) ? box.get(i.id) : '+'}</button>
    </article>`).join('');
  $$('[data-build]').forEach(b => b.onclick = () => addToBox(b.dataset.build));
}
$('#build-tabs').innerHTML = BUILD.cats.map(c =>
  `<button class="tab ${c.id === activeCat ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`).join('');
$('#build-tabs').addEventListener('click', e => {
  const t = e.target.closest('.tab'); if(!t) return;
  $$('#build-tabs .tab').forEach(x => x.classList.remove('active'));
  t.classList.add('active'); activeCat = t.dataset.cat; renderBuildItems();
});
function addToBox(id){
  if(boxUnits() >= BUILD.capacity){ toast(BUILD.fullMsg); return; }
  box.set(id, (box.get(id) || 0) + 1);
  const i = BUILD.items.find(x => x.id === id);
  toast(i.name + ' ' + BUILD.addedMsg);
  syncBox();
}
function setBoxQty(id, q){
  if(q <= 0) box.delete(id); else box.set(id, q);
  syncBox();
}
function syncBox(){
  /* mirror into cart drawer */
  [...cart.keys()].filter(k => k.startsWith('box-') || k === 'wrap').forEach(k => cart.delete(k));
  box.forEach((q,id) => {
    const i = BUILD.items.find(x => x.id === id);
    cart.set('box-' + id, {name:i.name, price:i.price, img:i.img, qty:q});
  });
  if($('#wrap-toggle').checked && boxUnits())
    cart.set('wrap', {name:BUILD.wrapLabel, price:BUILD.wrapPrice, img:'', qty:1});
  renderCart(true);
  renderBuildItems();
  const units = boxUnits(), total = boxTotal();
  $('#box-count').textContent = units + ' / ' + BUILD.capacity;
  $('#box-total').textContent = eur(total);
  const pct = BUILD.budget ? Math.min(100, total / BUILD.budget * 100) : units / BUILD.capacity * 100;
  $('#box-progress').style.width = pct + '%';
  const hint = $('#box-hint');
  if(!units) hint.textContent = BUILD.emptyHint;
  else if(BUILD.budget && total < BUILD.budget) hint.textContent = eur(BUILD.budget - total) + ' under your ' + eur(BUILD.budget) + ' budget — room for one more.';
  else if(BUILD.budget) hint.textContent = 'Over the ' + eur(BUILD.budget) + ' budget by ' + eur(total - BUILD.budget) + '. Still a lovely box.';
  else if(units >= BUILD.capacity) hint.textContent = BUILD.fullHint;
  else hint.textContent = (BUILD.capacity - units) + ' spaces left in the box.';
  const slots = [];
  box.forEach((q,id) => { const i = BUILD.items.find(x => x.id === id);
    for(let n = 0; n < q; n++) slots.push(`<div class="crate-slot"><img src="${i.img}" alt="${i.name}"></div>`); });
  while(slots.length < BUILD.capacity) slots.push('<div class="crate-slot">empty</div>');
  $('#crate').innerHTML = slots.join('');
  $('#box-list').innerHTML = [...box.entries()].map(([id,q]) => {
    const i = BUILD.items.find(x => x.id === id);
    return `<li><span>${q} × ${i.name}</span><span>${eur(i.price * q)} <button data-boxdec="${id}" aria-label="Remove one ${i.name}">−</button></span></li>`;
  }).join('');
  $$('[data-boxdec]').forEach(b => b.onclick = () => setBoxQty(b.dataset.boxdec, (box.get(b.dataset.boxdec) || 1) - 1));
  $('#box-order').disabled = !units;
  setSummary(units ? `${BUILD.summaryLabel}: ${units} items, ${eur(total)}${$('#wrap-toggle').checked ? ' incl. ' + BUILD.wrapLabel.toLowerCase() : ''}.` : SITE.defaultSummary);
}
cartHook = (key, d) => {
  if(key.startsWith('box-')){
    const id = key.slice(4);
    if(d > 0 && boxUnits() >= BUILD.capacity){ toast(BUILD.fullMsg); return false; }
    setTimeout(() => setBoxQty(id, (box.get(id) || 0) + d), 0);
    return false; /* syncBox re-renders cart */
  }
  if(key === 'wrap'){ setTimeout(() => { $('#wrap-toggle').checked = false; syncBox(); }, 0); return false; }
  return true;
};
$('#wrap-toggle').addEventListener('change', syncBox);
$('#box-order').onclick = () => openDrawer(true);
boxReady = true;
renderBuildItems(); syncBox();
/* rail adds route into the box when the item belongs to the builder */
function syncRailButtons(){
  $$('[data-rail]').forEach(b => {
    const inBox = boxReady && box.has(b.dataset.rail), inCart = cart.has(b.dataset.rail);
    b.classList.toggle('added', inBox || inCart);
    b.textContent = (inBox || inCart) ? '✓' : '+';
  });
}
$$('[data-rail]').forEach(b => b.onclick = () => {
  if(BUILD.items.some(i => i.id === b.dataset.rail)) addToBox(b.dataset.rail);
  else { const i = ITEMS.find(x => x.id === b.dataset.rail);
         addToCart(i.id, {name:i.name, price:i.price, img:i.img}); }
});
syncRailButtons();
