/* nav-shell.js — injects nav + cart drawer + toast into every page */

document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop() || 'index.html';

  const navLinks = [
    { href:'index.html', label:'Home' },
    { href:'shop.html',  label:'Shop' },
    { href:'about.html', label:'About' },
    { href:'contact.html', label:'Contact' },
  ];

  const shell = `
    <div class="cursor"></div>
    <div class="cursor-ring"></div>

    <!-- Cart Overlay -->
    <div class="cart-overlay" id="cartOverlay" onclick="SH.toggleCart()"></div>
    <aside class="cart-drawer" id="cartDrawer">
      <div class="cart-head">
        <h3>Your Basket</h3>
        <button class="cart-close" onclick="SH.toggleCart()">✕</button>
      </div>
      <div class="cart-body" id="cartBody"></div>
      <div class="cart-foot" id="cartFoot" style="display:none"></div>
    </aside>

    <!-- Toast -->
    <div class="toast" id="toast"></div>

    <!-- Nav -->
    <nav>
      <a class="nav-logo" href="index.html">Soul <span>Habits</span></a>
      <ul class="nav-links">
        ${navLinks.map(l => `<li><a href="${l.href}"${l.href===page?' class="active"':''}>${l.label}</a></li>`).join('')}
      </ul>
      <div class="nav-right">
        <button class="nav-cart" onclick="SH.toggleCart()">
          Basket <div class="cart-count" id="cartCount">0</div>
        </button>
        <button class="hamburger" onclick="SH.toggleMenu()">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  `;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = shell;
  document.body.insertBefore(wrapper, document.body.firstChild);

  // Common footer
  const footerEl = document.getElementById('site-footer');
  if (footerEl) {
    footerEl.innerHTML = `
      <footer>
        <div>
          <div class="footer-logo">Soul <span>Habits</span></div>
          <p class="tagline">We believe in the power of small, intentional rituals that bring calm and clarity to your everyday life.</p>
        </div>
        <div class="footer-col">
          <h4>Shop</h4>
          <ul>
            <li><a href="shop.html">All Products</a></li>
            <li><a href="shop.html?cat=Candle">Scented Candles</a></li>
            <li><a href="shop.html?cat=Booklet">Affirmation Booklets</a></li>
            <li><a href="shop.html?cat=Poster">Calming Posters</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Info</h4>
          <ul>
            <li><a href="about.html">Our Story</a></li>
            <li><a href="contact.html">Contact Us</a></li>
            <li><a href="#">FAQ</a></li>
            <li><a href="#">Shipping Policy</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Follow Us</h4>
          <ul>
            <li><a href="#">Instagram</a></li>
            <li><a href="#">Pinterest</a></li>
            <li><a href="#">Facebook</a></li>
          </ul>
        </div>
      </footer>
      <div class="footer-bottom">
        <p>© 2025 Soul Habits. All rights reserved.</p>
        <p>Made with 🤍 for anxious souls</p>
      </div>
    `;
  }
});
