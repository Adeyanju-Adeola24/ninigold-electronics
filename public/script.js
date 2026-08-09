'use strict';

/* ---------- Cart state ---------- */
let cart = JSON.parse(localStorage.getItem('ng_cart') || '[]');

/* ---------- Helpers ---------- */
const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');
const $ = (s, p = document) => p.querySelector(s);

function saveCart() {
  localStorage.setItem('ng_cart', JSON.stringify(cart));
  updateCartUI();
}

/* ---------- Navigation ---------- */
$('#year').textContent = new Date().getFullYear();
const navToggle = $('#navToggle'), nav = $('#nav');
navToggle.addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => nav.classList.remove('open')));

/* ---------- Load categories + products (static mode — GitHub Pages friendly) ---------- */
async function loadCategories() {
  try {
    const cats = [...new Set(products.map((p) => p.category))];
    const filterWrap = $('#filters');
    cats.forEach((c) => {
      const b = document.createElement('button');
      b.className = 'filter';
      b.dataset.filter = c.toLowerCase();
      b.textContent = c;
      b.addEventListener('click', () => setFilter(b));
      filterWrap.appendChild(b);
    });
  } catch (e) {
    console.error('cat error', e);
  }
}

function setFilter(btn) {
  document.querySelectorAll('#filters .filter').forEach((f) => f.classList.remove('active'));
  btn.classList.add('active');
  currentFilter = btn.dataset.filter;
  renderAll();
}

let products = [];
let currentFilter = 'all';

async function loadProducts() {
  try {
    const res = await fetch('products.json');
    products = await res.json();
    renderAll();
  } catch (e) {
    $('#productGrid').innerHTML = '<div class="empty-state">Could not load products. Please refresh.</div>';
  }
}

function renderAll() {
  const query = ($('#search').value || '').toLowerCase();
  const grid = $('#productGrid');
  let list = products;

  if (currentFilter !== 'all') list = list.filter((p) => p.category.toLowerCase() === currentFilter);
  if (query) list = list.filter((p) => (p.name + ' ' + (p.brand || '')).toLowerCase().includes(query));

  if (!list.length) {
    grid.innerHTML = '<div class="empty-state">No products match your search.</div>';
    return;
  }

  grid.innerHTML = list.map((p) => `
    <article class="card" data-id="${p.id}">
      <div class="card-img" style="background-image:url('${p.image}')"></div>
      ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
      <div class="card-body">
        <h3>${p.name}</h3>
        <p class="card-meta">${p.brand || ''} &bull; ${p.category}${p.stock > 0 ? '' : ' &bull; <span style="color:var(--danger)">Out of stock</span>'}</p>
        <div class="card-rating">★ ${p.rating} <span style="color:var(--muted);font-size:.8rem">(${p.reviews})</span></div>
        <p class="card-price">${naira(p.price)}${p.old_price ? `<span class="old">${naira(p.old_price)}</span>` : ''}</p>
        <div class="card-actions">
          <button class="btn-add" data-add="${p.id}" ${p.stock > 0 ? '' : 'disabled'}>${p.stock > 0 ? 'Add to Cart' : 'Sold Out'}</button>
        </div>
      </div>
    </article>`).join('');

  grid.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => addToCart(Number(b.dataset.add))));
}

$('#search').addEventListener('input', () => renderAll());

/* ---------- Cart ---------- */
function addToCart(id) {
  const prod = products.find((p) => p.id === id);
  if (!prod || prod.stock <= 0) return;
  const existing = cart.find((c) => c.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  openCart();
}

function updateCartUI() {
  const count = cart.reduce((s, c) => s + c.qty, 0);
  $('#cartCount').textContent = count;
  const wrap = $('#cartItems');
  const totalWrap = $('#cartTotal');

  if (!count) {
    wrap.innerHTML = '<div class="cart-empty">Your cart is empty.<br>Browse the store and add some gadgets!</div>';
    totalWrap.textContent = '₦0';
    return;
  }

  wrap.innerHTML = cart.map((c) => {
    const p = products.find((x) => x.id === c.id);
    if (!p) return '';
    return `
      <div class="cart-item">
        <div class="cart-item-img" style="background-image:url('${p.image}')"></div>
        <div class="cart-item-info">
          <strong>${p.name}</strong>
          <span>${naira(p.price)}</span>
          <div class="qty">
            <button data-dec="${p.id}">−</button>
            <span>${c.qty}</span>
            <button data-inc="${p.id}">+</button>
          </div>
        </div>
        <button class="remove" data-rm="${p.id}" aria-label="Remove">&times;</button>
      </div>`;
  }).join('');

  const total = cart.reduce((s, c) => {
    const p = products.find((x) => x.id === c.id);
    return s + (p ? p.price * c.qty : 0);
  }, 0);
  totalWrap.textContent = naira(total);

  wrap.querySelectorAll('[data-inc]').forEach((b) => b.addEventListener('click', () => changeQty(Number(b.dataset.inc), 1)));
  wrap.querySelectorAll('[data-dec]').forEach((b) => b.addEventListener('click', () => changeQty(Number(b.dataset.dec), -1)));
  wrap.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => removeItem(Number(b.dataset.rm))));
}

function changeQty(id, d) {
  const c = cart.find((x) => x.id === id);
  if (!c) return;
  c.qty += d;
  if (c.qty <= 0) cart = cart.filter((x) => x.id !== id);
  saveCart();
}
function removeItem(id) { cart = cart.filter((x) => x.id !== id); saveCart(); }

/* ---------- Cart drawer ---------- */
const cartDrawer = $('#cartDrawer'), cartOverlay = $('#cartOverlay');
function openCart() { cartDrawer.classList.add('open'); cartOverlay.classList.add('open'); }
function closeCart() { cartDrawer.classList.remove('open'); cartOverlay.classList.remove('open'); }
$('#cartBtn').addEventListener('click', openCart);
$('#cartClose').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

/* ---------- Checkout ---------- */
$('#checkoutBtn').addEventListener('click', () => {
  if (!cart.length) { $('#cartNote').textContent = 'Your cart is empty.'; return; }
  $('#checkoutOverlay').classList.add('open');
  $('#checkoutModal').classList.add('open');
  $('#checkoutNote').textContent = '';
});
$('#checkoutClose').addEventListener('click', closeCheckout);
$('#checkoutOverlay').addEventListener('click', closeCheckout);
function closeCheckout() {
  $('#checkoutOverlay').classList.remove('open');
  $('#checkoutModal').classList.remove('open');
}

$('#checkoutForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const data = Object.fromEntries(new FormData(f).entries());
  const note = $('#checkoutNote');
  note.className = 'form-note';

  // Build a WhatsApp order message (static frontend has no backend).
  const lines = cart.map((c) => {
    const p = products.find((x) => x.id === c.id);
    return p ? `  • ${p.name} x${c.qty} — ${naira(p.price * c.qty)}` : '';
  }).filter(Boolean);
  const total = cart.reduce((s, c) => { const p = products.find((x) => x.id === c.id); return s + (p ? p.price * c.qty : 0); }, 0);
  const msg = `Hi Nini Gold! I'd like to order:%0A${encodeURIComponent(lines.join('\n'))}%0A%0ATotal: ${encodeURIComponent(naira(total))}%0AName: ${encodeURIComponent(data.name || '')}%0APhone: ${encodeURIComponent(data.phone || '')}%0AAddress: ${encodeURIComponent(data.address || '')}, ${encodeURIComponent(data.city || '')}`;
  window.open('https://wa.me/2347065654092?text=' + msg, '_blank');

  note.textContent = '✅ Opening WhatsApp to confirm your order...';
  note.style.color = 'var(--green)';
  cart = []; saveCart();
  f.reset();
  setTimeout(() => { closeCheckout(); note.textContent = ''; }, 2000);
});

/* ---------- Inquiry (static mode — opens WhatsApp too) ---------- */
$('#inquiryForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const data = Object.fromEntries(new FormData(f).entries());
  const note = $('#inquiryNote');
  note.className = 'form-note';
  const msg = `Hi Nini Gold! Inquiry from website:%0AName: ${encodeURIComponent(data.name || '')}%0APhone: ${encodeURIComponent(data.phone || '')}%0AEmail: ${encodeURIComponent(data.email || '')}%0AMessage: ${encodeURIComponent(data.message || '')}`;
  window.open('https://wa.me/2347065654092?text=' + msg, '_blank');
  note.textContent = '✅ Opening WhatsApp with your inquiry...';
  note.style.color = 'var(--green)';
  f.reset();
  setTimeout(() => { note.textContent = ''; }, 2500);
});

/* ---------- Init ---------- */
loadCategories();
loadProducts();
updateCartUI();

/* ---------- Reveal on scroll (redesign) ---------- */
(function(){
  const els = document.querySelectorAll('.reveal');
  if(!els.length) return;
  if(!('IntersectionObserver' in window)){ els.forEach(e=>e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
  },{threshold:.12});
  els.forEach(e=>io.observe(e));
})();
