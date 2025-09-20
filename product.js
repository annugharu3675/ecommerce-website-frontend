/* ====== PRODUCT.JS — DETAIL PAGE WITH VARIANTS, QTY, CART ====== */

(function () {
  // run this file safely on any page
  const hasId = new URLSearchParams(location.search).has("id");
  if (!hasId && !/product\.html$/i.test(location.pathname)) {
    // Still keep cart count in sync on other pages
    updateCartCount();
    return;
  }

  // ---- Cart helpers ----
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
    const badge = document.querySelector(".header .cart .badge");
    if (badge) badge.textContent = total;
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

  updateCartCount();

  // ---- Build UI container (works with any existing HTML) ----
  let root = document.getElementById("product-root");
  if (!root) {
    root = document.createElement("section");
    root.id = "product-root";
    root.innerHTML = `
      <div class="pd-wrap" style="max-width:1100px;margin:32px auto;padding:24px;border-radius:16px;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.06);display:grid;grid-template-columns:1fr 1.1fr;gap:28px;">
        <div class="pd-media">
          <img id="pd-image" src="" alt="Product Image" style="width:100%;max-height:520px;object-fit:contain;border-radius:12px;background:#f6f7f9;">
        </div>
        <div class="pd-info" style="display:flex;flex-direction:column;gap:12px;">
          <h1 id="pd-name" style="margin:0;font-size:28px;line-height:1.2;"></h1>
          <div id="pd-price" style="font-size:22px;font-weight:700;color:#10b981;"></div>
          <p id="pd-desc" style="opacity:.9"></p>

          <div class="pd-opts" style="display:flex;gap:16px;flex-wrap:wrap;">
            <label>Size:
              <select id="pd-size">
                <option>S</option><option>M</option><option>L</option><option>XL</option>
              </select>
            </label>
            <label>Color:
              <select id="pd-color">
                <option>Red</option><option>Blue</option><option>Black</option><option>White</option>
              </select>
            </label>
          </div>

          <div class="pd-qty" style="display:flex;align-items:center;gap:8px;margin-top:6px;">
            <button id="pd-minus" style="width:36px;height:36px;border:none;border-radius:8px;background:#e5e7eb;cursor:pointer;">-</button>
            <input id="pd-qty" type="number" min="1" max="10" value="1" style="width:56px;text-align:center;padding:8px;border:1px solid #d1d5db;border-radius:8px;">
            <button id="pd-plus" style="width:36px;height:36px;border:none;border-radius:8px;background:#e5e7eb;cursor:pointer;">+</button>
          </div>

          <div class="pd-actions" style="display:flex;gap:12px;margin-top:10px;">
            <button id="pd-add" style="flex:1;padding:12px 16px;border:none;border-radius:10px;background:#f59e0b;color:#111;font-weight:700;cursor:pointer;">Add to Cart</button>
            <button id="pd-buy" style="flex:1;padding:12px 16px;border:none;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">Buy Now</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(root);
  }

  const id = Number(new URLSearchParams(location.search).get("id"));
  const API_ONE = `https://fakestoreapi.com/products/${id}`;

  // ---- Load product (API first, then local fallback) ----
  function fillProduct(p) {
    document.getElementById("pd-image").src = p.image;
    document.getElementById("pd-name").textContent = p.title;
    document.getElementById("pd-price").textContent = `$${Number(p.price).toFixed(2)}`;
    document.getElementById("pd-desc").textContent = p.description || "";
    // save for Buy Now/add
    root.dataset.pid = p.id;
    root.dataset.pname = p.title;
    root.dataset.pprice = p.price;
    root.dataset.pimage = p.image;
  }

  fetch(API_ONE)
    .then(r => {
      if (!r.ok) throw new Error("bad status");
      return r.json();
    })
    .then(fillProduct)
    .catch(() => {
      // fallback to previously saved catalog / selectedProduct
      const catalog = JSON.parse(localStorage.getItem("catalog") || "[]");
      const fromCatalog = catalog.find(x => x.id === id);
      const fromSelected = JSON.parse(localStorage.getItem("selectedProduct") || "null");
      const p = fromCatalog || (fromSelected && fromSelected.id === id ? fromSelected : null);
      if (p) fillProduct(p);
      else {
        root.innerHTML = `<p style="text-align:center;color:#ef4444;">⚠️ Product not found.</p>`;
        return;
      }
    })
    .finally(() => attachActions());

  // ---- Wire up qty & buttons ----
  function attachActions() {
    const minus = document.getElementById("pd-minus");
    const plus  = document.getElementById("pd-plus");
    const qtyIn = document.getElementById("pd-qty");
    const addBtn = document.getElementById("pd-add");
    const buyBtn = document.getElementById("pd-buy");
    const sizeSel = document.getElementById("pd-size");
    const colorSel = document.getElementById("pd-color");

    if (!minus || !plus || !qtyIn || !addBtn || !buyBtn) return; // safety

    minus.addEventListener("click", () => {
      const v = Math.max(1, Math.min(10, Number(qtyIn.value) - 1));
      qtyIn.value = v;
    });
    plus.addEventListener("click", () => {
      const v = Math.max(1, Math.min(10, Number(qtyIn.value) + 1));
      qtyIn.value = v;
    });
    qtyIn.addEventListener("input", () => {
      const v = Math.max(1, Math.min(10, Number(qtyIn.value) || 1));
      qtyIn.value = v;
    });

    function addCurrentToCart() {
      const pid   = Number(root.dataset.pid);
      const name  = root.dataset.pname;
      const price = Number(root.dataset.pprice);
      const image = root.dataset.pimage;
      const size  = sizeSel.value;
      const color = colorSel.value;
      const qty   = Number(qtyIn.value);

      if (!pid || !name) return;

      const cart = getCart();
      const existing = cart.find(it => it.id === pid && it.size === size && it.color === color);
      if (existing) existing.quantity += qty;
      else cart.push({ id: pid, name, price, image, size, color, quantity: qty });

      setCart(cart);
      return { pid, name, qty };
    }

    addBtn.addEventListener("click", () => {
      const added = addCurrentToCart();
      if (added) showToast(`Added ${added.qty} × ${added.name}`);
    });

    buyBtn.addEventListener("click", () => {
      const added = addCurrentToCart();
      if (added) showToast(`Added to cart. Proceed to checkout/cart.`);
      // If you have a cart.html or checkout.html, you can redirect:
      // window.location.href = "cart.html";
    });
  }
})();
