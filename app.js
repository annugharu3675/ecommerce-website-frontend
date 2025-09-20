/* ====== APP.JS — PRODUCT LIST + ADD TO CART + VIEW DETAILS + AUTH ====== */

// ---- Mobile nav ----
const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("nav-menu");
if (hamburger && navMenu) {
  hamburger.addEventListener("click", () => navMenu.classList.toggle("active"));
}

// ---- Product list ----
const productGrid = document.getElementById("product-grid");
const API = "https://fakestoreapi.com/products";

// ================= AUTH HELPERS ================= //
function getUser() {
  return JSON.parse(localStorage.getItem("user") || "null");
}
function setUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
  updateAuthLinks();
}
function logoutUser() {
  localStorage.removeItem("user");
  updateAuthLinks();
}

// Update header auth links
function updateAuthLinks() {
  const container = document.getElementById("auth-links");
  if (!container) return;

  const user = getUser();
  if (user) {
    container.innerHTML = `
      <span>👋 Hello, ${user.name}</span>
      <a href="#" id="logout-btn">Logout</a>
    `;
    const btn = document.getElementById("logout-btn");
    if (btn) btn.addEventListener("click", (e) => {
      e.preventDefault();
      logoutUser();
      showToast("Logged out successfully");
    });
  } else {
    container.innerHTML = `
      <a href="auth.html">Login / Signup</a>
    `;
  }
}

// ================= CART HELPERS ================= //
function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}
function setCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}
function updateCartCount() {
  const total = getCart().reduce((s, it) => s + (it.quantity || 1), 0);
  document.querySelectorAll("#cart-count").forEach(el => (el.textContent = total));
}
function showToast(msg) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  Object.assign(t.style, {
    position: "fixed", left: "50%", top: "20px", transform: "translateX(-50%)",
    background: "#111", color: "#fff", padding: "10px 16px", borderRadius: "8px",
    zIndex: 9999, opacity: 0, transition: "opacity .25s"
  });
  document.body.appendChild(t);
  requestAnimationFrame(() => (t.style.opacity = 1));
  setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.remove(), 250); }, 1800);
}

// ================= CART ACTIONS ================= //
function addToCartFromListing(product) {
  const cart = getCart();
  const size = "M";
  const color = "Red";
  const existing = cart.find(it => it.id === product.id && it.size === size && it.color === color);
  if (existing) existing.quantity += 1;
  else cart.push({ id: product.id, name: product.title, price: product.price, image: product.image, size, color, quantity: 1 });
  setCart(cart);
  showToast("Added to cart");
}

// ================= RENDER PRODUCTS ================= //
function renderCards(list) {
  localStorage.setItem("catalog", JSON.stringify(list));
  productGrid.innerHTML = "";
  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${p.image}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p class="price">$${p.price.toFixed(2)}</p>
      <div class="card-actions">
        <button class="btn view" data-id="${p.id}">View Details</button>
        <button class="btn add" data-id="${p.id}">Add to Cart</button>
      </div>
    `;
    productGrid.appendChild(card);
  });

  // Event delegation (DON’T use {once:true}, or buttons stop working after first load)
  productGrid.addEventListener("click", (e) => {
    const viewBtn = e.target.closest(".view");
    const addBtn  = e.target.closest(".add");
    if (!viewBtn && !addBtn) return;

    const id = Number((viewBtn || addBtn).dataset.id);
    const product = list.find(p => p.id === id);
    if (!product) return;

    if (viewBtn) {
      localStorage.setItem("selectedProduct", JSON.stringify(product));
      window.location.href = `product.html?id=${id}`;
    } else if (addBtn) {
      addToCartFromListing(product);
    }
  });
}

// ================= LOAD PRODUCTS ================= //
function loadProducts() {
  updateCartCount();
  updateAuthLinks();

  if (!productGrid) return;
  const loading = document.createElement("div");
  loading.id = "loading";
  loading.textContent = "Loading products...";
  productGrid.appendChild(loading);

  fetch(API)
    .then(r => r.json())
    .then(products => {
      loading.remove();
      renderCards(products);
    })
    .catch(err => {
      console.error(err);
      loading.remove();
      const fallback = JSON.parse(localStorage.getItem("catalog") || "[]");
      if (fallback.length) {
        renderCards(fallback);
      } else {
        productGrid.innerHTML = `<div id="error">Failed to load products. Try again later.</div>`;
      }
    });
}

document.addEventListener("DOMContentLoaded", loadProducts);
