/* ============================================================
   SOUL HABITS — Shared Frontend Backend (store.js)
   Single source of truth for cart, products, and state.
   Uses sessionStorage for persistence across pages.
   ============================================================ */

const SH = (() => {

  // ── PRODUCTS DATABASE ──────────────────────────────────────
  const PRODUCTS = [
    { id:'c1', name:'Lavender Dreams',     category:'Candle',  price:899,  salePrice:null, tag:'best', emoji:'🕯️', bg:'#ede5d8', desc:'Calming lavender & vanilla blend. 45hr burn time.' },
    { id:'c2', name:'Eucalyptus Calm',     category:'Candle',  price:849,  salePrice:null, tag:'new',  emoji:'🕯️', bg:'#e5ede8', desc:'Fresh eucalyptus with hints of mint. Pure soy wax.' },
    { id:'c3', name:'Rose & Amber',        category:'Candle',  price:999,  salePrice:null, tag:'',     emoji:'🕯️', bg:'#ede5e8', desc:'Warm rose petals and smoky amber resin. 50hr burn.' },
    { id:'c4', name:'Cedarwood Dusk',      category:'Candle',  price:950,  salePrice:null, tag:'best', emoji:'🕯️', bg:'#e8dfd5', desc:'Grounding cedarwood and sandalwood. Handpoured.' },
    { id:'c5', name:'Chamomile Nights',    category:'Candle',  price:799,  salePrice:649,  tag:'sale', emoji:'🕯️', bg:'#ede9d5', desc:'Soft chamomile and honey. Perfect before bedtime.' },
    { id:'c6', name:'Ocean Mist',          category:'Candle',  price:1099, salePrice:null, tag:'new',  emoji:'🕯️', bg:'#d5e5ed', desc:'Sea salt and driftwood. Feel the coastal calm.' },
    { id:'b1', name:'Daily Affirmations',  category:'Booklet', price:349,  salePrice:299,  tag:'sale', emoji:'📖', bg:'#ede8f5', desc:'90 days of morning affirmations. A5 format.' },
    { id:'b2', name:'Morning Mantras',     category:'Booklet', price:299,  salePrice:null, tag:'best', emoji:'📖', bg:'#f5ede8', desc:'Start each day with intention. 60 hand-written mantras.' },
    { id:'b3', name:'Anxiety Release',     category:'Booklet', price:399,  salePrice:null, tag:'new',  emoji:'📖', bg:'#e8f5ed', desc:'Guided journal prompts specifically for anxiety relief.' },
    { id:'b4', name:'Self Love Notes',     category:'Booklet', price:379,  salePrice:null, tag:'',     emoji:'📖', bg:'#f5e8f0', desc:'52 weekly love letters to yourself. Beautiful artwork.' },
    { id:'b5', name:'Mindful Moments',     category:'Booklet', price:449,  salePrice:null, tag:'',     emoji:'📖', bg:'#ede5d8', desc:'Daily check-in prompts for mindfulness practice.' },
    { id:'p1', name:'Breathe Easy',        category:'Poster',  price:599,  salePrice:null, tag:'new',  emoji:'🖼️', bg:'#e8efe5', desc:'Minimalist breathing reminder. A3 print-ready.' },
    { id:'p2', name:'You Are Enough',      category:'Poster',  price:549,  salePrice:null, tag:'best', emoji:'🖼️', bg:'#f5eae8', desc:'Warm typography. A powerful daily reminder.' },
    { id:'p3', name:'Still Waters',        category:'Poster',  price:649,  salePrice:null, tag:'',     emoji:'🖼️', bg:'#e8f0f5', desc:'Abstract calm water illustration. Soothing palette.' },
    { id:'p4', name:'This Too Shall Pass', category:'Poster',  price:599,  salePrice:499,  tag:'sale', emoji:'🖼️', bg:'#f5f0e8', desc:'Gentle reminder for hard days. Earthy tones.' },
    { id:'p5', name:'Bloom Slowly',        category:'Poster',  price:699,  salePrice:null, tag:'new',  emoji:'🖼️', bg:'#ede8f5', desc:'Botanical line art with calming affirmation.' },
  ];

  // ── CART STATE (persisted via sessionStorage) ──────────────
  function loadCart() {
    try { return JSON.parse(sessionStorage.getItem('sh_cart') || '[]'); }
    catch(e) { return []; }
  }
  function saveCart(cart) {
    sessionStorage.setItem('sh_cart', JSON.stringify(cart));
  }

  function getCart() { return loadCart(); }

  function addToCart(productId, qty = 1) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return false;
    const cart = loadCart();
    const existing = cart.find(i => i.id === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.salePrice || product.price,
        originalPrice: product.price,
        emoji: product.emoji,
        qty
      });
    }
    saveCart(cart);
    updateNavCount();
    return product;
  }

  function updateQty(productId, delta) {
    const cart = loadCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      const idx = cart.indexOf(item);
      cart.splice(idx, 1);
    }
    saveCart(cart);
    updateNavCount();
  }

  function removeFromCart(productId) {
    const cart = loadCart().filter(i => i.id !== productId);
    saveCart(cart);
    updateNavCount();
  }

  function clearCart() {
    saveCart([]);
    updateNavCount();
  }

  // ── CART CALCULATIONS ──────────────────────────────────────
  function getCartTotals() {
    const cart = loadCart();
    const itemCount = cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
    const shipping = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 99;
    const tax = Math.round(subtotal * 0.18); // 18% GST
    const total = subtotal + shipping + tax;
    return { cart, itemCount, subtotal, shipping, tax, total };
  }

  // ── FORMAT ─────────────────────────────────────────────────
  function fmt(num) {
    return '₹' + num.toLocaleString('en-IN');
  }

  // ── NAV COUNT UPDATE ───────────────────────────────────────
  function updateNavCount() {
    const { itemCount } = getCartTotals();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = itemCount;
      el.classList.add('bump');
      setTimeout(() => el.classList.remove('bump'), 300);
    });
  }

  // ── RENDER CART DRAWER ─────────────────────────────────────
  function renderCartDrawer() {
    const { cart, itemCount, subtotal, shipping, tax, total } = getCartTotals();
    const body = document.getElementById('cartBody');
    const foot = document.getElementById('cartFoot');
    if (!body) return;

    if (cart.length === 0) {
      body.innerHTML = `
        <div class="cart-empty-state">
          <span class="big-icon">🛒</span>
          <p>Your basket is empty.<br>Find something that soothes your soul.</p>
          <a href="shop.html" class="btn btn-outline" style="margin-top:1.5rem">Browse Shop</a>
        </div>`;
      if (foot) foot.style.display = 'none';
      return;
    }

    body.innerHTML = cart.map(item => `
      <div class="cart-item-row" id="ci-${item.id}">
        <div class="ci-thumb">${item.emoji}</div>
        <div class="ci-info">
          <div class="ci-name">${item.name}</div>
          <div class="ci-cat">${item.category}</div>
          <div class="ci-bottom">
            <div class="ci-price">${fmt(item.price * item.qty)}</div>
            <div class="ci-controls">
              <button class="qty-btn" onclick="SH.updateQty('${item.id}',-1);SH.renderCartDrawer()">−</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn" onclick="SH.updateQty('${item.id}',1);SH.renderCartDrawer()">+</button>
              <button class="ci-remove" onclick="SH.removeFromCart('${item.id}');SH.renderCartDrawer()" title="Remove">✕</button>
            </div>
          </div>
        </div>
      </div>`).join('');

    if (foot) {
      foot.style.display = 'block';
      foot.innerHTML = `
        <div class="cart-summary-row"><span>Subtotal (${itemCount} item${itemCount!==1?'s':''})</span><span>${fmt(subtotal)}</span></div>
        <div class="cart-summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span style="color:var(--sage)">Free</span>' : fmt(shipping)}</span></div>
        <div class="cart-summary-row"><span>GST (18%)</span><span>${fmt(tax)}</span></div>
        <div class="cart-summary-row total"><span>Total</span><strong>${fmt(total)}</strong></div>
        <a href="checkout.html" class="btn btn-primary btn-full">Proceed to Checkout →</a>
        ${shipping > 0 ? `<p class="cart-note">Add ${fmt(999 - subtotal)} more for free shipping 🚚</p>` : '<p class="cart-note" style="color:var(--sage)">✓ You\'ve unlocked free shipping!</p>'}`;
    }
  }

  // ── TOGGLE CART DRAWER ─────────────────────────────────────
  function toggleCart() {
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    const isOpen = drawer && drawer.classList.contains('open');
    if (!isOpen) renderCartDrawer();
    drawer && drawer.classList.toggle('open');
    overlay && overlay.classList.toggle('open');
    document.body.style.overflow = isOpen ? '' : 'hidden';
  }

  // ── TOAST ──────────────────────────────────────────────────
  function toast(msg, duration = 2800) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), duration);
  }

  // ── CURSOR ─────────────────────────────────────────────────
  function initCursor() {
    const c = document.querySelector('.cursor');
    const r = document.querySelector('.cursor-ring');
    if (!c || !r) return;
    document.addEventListener('mousemove', e => {
      c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px';
      setTimeout(() => { r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; }, 60);
    });
    document.addEventListener('mousedown', () => c.style.transform = 'translate(-50%,-50%) scale(1.8)');
    document.addEventListener('mouseup', () => c.style.transform = 'translate(-50%,-50%) scale(1)');
  }

  // ── MOBILE MENU ────────────────────────────────────────────
  function toggleMenu() {
    document.querySelector('.nav-links')?.classList.toggle('mobile-open');
  }

  // ── NEWSLETTER ─────────────────────────────────────────────
  function subscribe(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const val = input.value.trim();
    if (!val || !val.includes('@')) { toast('Please enter a valid email address.'); return; }
    input.value = '';
    toast('Welcome to the Soul Habits family! 🌿');
  }

  // ── INIT (call on every page) ──────────────────────────────
  function init() {
    initCursor();
    updateNavCount();
    // Mark active nav link
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(a => {
      if (a.getAttribute('href') === page) a.classList.add('active');
    });
  }

  return { PRODUCTS, getCart, addToCart, updateQty, removeFromCart, clearCart, getCartTotals, fmt, renderCartDrawer, toggleCart, toast, subscribe, toggleMenu, init, updateNavCount, loadCart };
})();

document.addEventListener('DOMContentLoaded', SH.init);
