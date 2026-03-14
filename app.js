"use strict";

/** ---------------------------
 *  Mock product data (like backend response)
 *  --------------------------- */
const PRODUCTS = [
  { id: "p1", name: "Running Shoes", price: 59.99, category: "Fashion", rating: 4.6, emoji: "👟", desc: "Lightweight shoes for everyday runs." },
  { id: "p2", name: "Casual Sneakers", price: 44.50, category: "Fashion", rating: 4.2, emoji: "👟", desc: "Comfortable sneakers for daily wear." },
  { id: "p3", name: "Leather Wallet", price: 25.00, category: "Accessories", rating: 4.4, emoji: "👛", desc: "Slim wallet with premium finish." },
  { id: "p4", name: "Bluetooth Headphones", price: 79.00, category: "Electronics", rating: 4.7, emoji: "🎧", desc: "Wireless sound with strong battery life." },
  { id: "p5", name: "Smart Watch", price: 99.99, category: "Electronics", rating: 4.3, emoji: "⌚", desc: "Track steps, heart rate, and notifications." },
  { id: "p6", name: "Backpack", price: 39.00, category: "Accessories", rating: 4.5, emoji: "🎒", desc: "Spacious backpack for work or travel." },
  { id: "p7", name: "Water Bottle", price: 14.99, category: "Home", rating: 4.1, emoji: "🧴", desc: "Reusable bottle, easy to carry." },
  { id: "p8", name: "Desk Lamp", price: 22.49, category: "Home", rating: 4.0, emoji: "💡", desc: "Warm light desk lamp with adjustable neck." },
  { id: "p9", name: "Sunglasses", price: 19.99, category: "Fashion", rating: 4.2, emoji: "🕶️", desc: "UV protection with modern style." },
  { id: "p10", name: "Wireless Mouse", price: 18.75, category: "Electronics", rating: 4.4, emoji: "🖱️", desc: "Smooth tracking, comfortable grip." },
  { id: "p11",name: "Jewellery", price: 67.9 , category: "Accessories", rating: 4.8, emoji: "💍", desc: "Elegant and stylish jewellery set." }
];
/** ---------------------------
 *  DOM references
 *  --------------------------- */
const productGrid = document.getElementById("productGrid");
const resultInfo = document.getElementById("resultInfo");

const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const sortSelect = document.getElementById("sortSelect");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");

const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const overlay = document.getElementById("overlay");
const cartDrawer = document.getElementById("cartDrawer");

const cartCount = document.getElementById("cartCount");
const cartItemsEl = document.getElementById("cartItems");
const subtotalEl = document.getElementById("subtotal");
const taxEl = document.getElementById("tax");
const totalEl = document.getElementById("total");

const clearCartBtn = document.getElementById("clearCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");

/** ---------------------------
 *  State
 *  cart shape: { [productId]: { id, qty } }
 *  --------------------------- */
const CART_KEY = "minishop_cart_v1";
let cart = loadCart();

/** ---------------------------
 *  Helpers
 *  --------------------------- */
function money(n) {
  return `$${n.toFixed(2)}`;
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getCartCount() {
  return Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
}

function findProduct(id) {
  return PRODUCTS.find(p => p.id === id);
}

/** ---------------------------
 *  Filters + sorting
 *  --------------------------- */
function getFilteredProducts() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = categorySelect.value;

  let list = PRODUCTS.slice();

  if (cat !== "all") {
    list = list.filter(p => p.category === cat);
  }

  if (q) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q)
    );
  }

  const sort = sortSelect.value;
  if (sort === "price-asc") list.sort((a,b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a,b) => b.price - a.price);
  if (sort === "rating-desc") list.sort((a,b) => b.rating - a.rating);
  // featured = original

  return list;
}

/** ---------------------------
 *  Render products
 *  --------------------------- */
function renderProducts() {
  const list = getFilteredProducts();

  resultInfo.textContent = `${list.length} product(s) shown`;

  productGrid.innerHTML = list.map(p => `
    <article class="card">
      <div class="thumb">
        <div class="tag">${p.category}</div>
        <span aria-hidden="true">${p.emoji}</span>
      </div>
      <div class="content">
        <div class="title">${p.name}</div>
        <div class="desc">${p.desc}</div>

        <div class="row">
          <div class="price">${money(p.price)}</div>
          <div class="rating">⭐ ${p.rating.toFixed(1)}</div>
        </div>

        <div class="card-actions">
          <button class="btn small btn-add" data-add="${p.id}">Add to Cart</button>
          <button class="btn small ghost" data-view="${p.id}">View</button>
        </div>
      </div>
    </article>
  `).join("");
}

/** ---------------------------
 *  Cart operations
 *  --------------------------- */
function addToCart(productId) {
  const p = findProduct(productId);
  if (!p) return;

  const current = cart[productId];
  cart[productId] = { id: productId, qty: current ? current.qty + 1 : 1 };

  saveCart();
  renderCart();
  updateCartBadge();
}

function setQty(productId, qty) {
  const n = Number(qty);
  if (!Number.isFinite(n)) return;

  if (n <= 0) {
    delete cart[productId];
  } else {
    cart[productId] = { id: productId, qty: Math.min(99, Math.max(1, n)) };
  }

  saveCart();
  renderCart();
  updateCartBadge();
}

function clearCart() {
  cart = {};
  saveCart();
  renderCart();
  updateCartBadge();
}

function calcTotals() {
  const items = Object.values(cart);

  const subtotal = items.reduce((sum, item) => {
    const p = findProduct(item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);

  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  return { subtotal, tax, total };
}

function renderCart() {
  const items = Object.values(cart);

  if (items.length === 0) {
    cartItemsEl.innerHTML = `<p class="muted">Your cart is empty.</p>`;
  } else {
    cartItemsEl.innerHTML = items.map(item => {
      const p = findProduct(item.id);
      if (!p) return "";
      return `
        <div class="cart-item">
          <div class="mini" aria-hidden="true">${p.emoji}</div>
          <div>
            <div class="ci-title">${p.name}</div>
            <div class="ci-meta">${money(p.price)} • ${p.category}</div>

            <div class="qty">
              <button class="btn" data-dec="${p.id}">−</button>
              <input type="number" min="1" max="99" value="${item.qty}" data-qty="${p.id}" />
              <button class="btn" data-inc="${p.id}">+</button>
            </div>
          </div>
          <div style="display:grid; gap:8px; justify-items:end;">
            <strong>${money(p.price * item.qty)}</strong>
            <button class="btn danger" data-remove="${p.id}">Remove</button>
          </div>
        </div>
      `;
    }).join("");
  }

  const { subtotal, tax, total } = calcTotals();
  subtotalEl.textContent = money(subtotal);
  taxEl.textContent = money(tax);
  totalEl.textContent = money(total);
}

function updateCartBadge() {
  cartCount.textContent = String(getCartCount());
}

/** ---------------------------
 *  Cart drawer
 *  --------------------------- */
function openCart() {
  cartDrawer.classList.add("show");
  overlay.classList.add("show");
  cartDrawer.setAttribute("aria-hidden", "false");
  overlay.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("show");
  overlay.classList.remove("show");
  cartDrawer.setAttribute("aria-hidden", "true");
  overlay.setAttribute("aria-hidden", "true");
}

/** ---------------------------
 *  Init categories
 *  --------------------------- */
function initCategories() {
  const cats = Array.from(new Set(PRODUCTS.map(p => p.category))).sort();
  for (const c of cats) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    categorySelect.appendChild(opt);
  }
}

/** ---------------------------
 *  Events
 *  --------------------------- */
searchInput.addEventListener("input", renderProducts);
categorySelect.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);

clearFiltersBtn.addEventListener("click", () => {
  searchInput.value = "";
  categorySelect.value = "all";
  sortSelect.value = "featured";
  renderProducts();
});

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

clearCartBtn.addEventListener("click", () => {
  if (confirm("Clear all items from cart?")) clearCart();
});

checkoutBtn.addEventListener("click", () => {
  const { total } = calcTotals();
  if (getCartCount() === 0) {
    alert("Your cart is empty.");
    return;
  }
  alert(`✅ Demo checkout successful!\nTotal: ${money(total)}\n\n(Frontend-only project)`);
  clearCart();
  closeCart();
});

/** Product grid click handling (event delegation) */
productGrid.addEventListener("click", (e) => {
  const addId = e.target?.dataset?.add;
  const viewId = e.target?.dataset?.view;

  if (addId) addToCart(addId);
  if (viewId) {
    const p = findProduct(viewId);
    if (p) alert(`${p.name}\n\n${p.desc}\nPrice: ${money(p.price)}\nRating: ${p.rating}`);
  }
});

/** Cart click handling (event delegation) */
cartItemsEl.addEventListener("click", (e) => {
  const dec = e.target?.dataset?.dec;
  const inc = e.target?.dataset?.inc;
  const remove = e.target?.dataset?.remove;

  if (dec) {
    const current = cart[dec]?.qty ?? 1;
    setQty(dec, current - 1);
  }
  if (inc) {
    const current = cart[inc]?.qty ?? 0;
    setQty(inc, current + 1);
  }
  if (remove) {
    setQty(remove, 0);
  }
});

/** Qty input change */
cartItemsEl.addEventListener("change", (e) => {
  const pid = e.target?.dataset?.qty;
  if (!pid) return;
  setQty(pid, e.target.value);
});

/** ESC to close cart */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCart();
});

/** ---------------------------
 *  Boot
 *  --------------------------- */
initCategories();
renderProducts();
renderCart();
updateCartBadge();