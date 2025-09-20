/* ====== CHECKOUT.JS — Checkout + Auth Integration ====== */

// ---- Cart helpers (reuse from app.js) ----
function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}
function setCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}
function updateCartCount() {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("#cart-count").forEach(el => el.textContent = totalItems);
}

// ---- Auth helpers (reuse from app.js) ----
function getUser() {
  return JSON.parse(localStorage.getItem("user") || "null");
}

// ---- Render checkout items ----
function renderCheckout() {
  const container = document.getElementById("checkout-items");
  const cart = getCart();
  container.innerHTML = "";
  let totalAmount = 0;

  if (!cart.length) {
    container.innerHTML = "<p>Your cart is empty.</p>";
    document.getElementById("checkout-total").textContent = "0.00";
    return;
  }

  cart.forEach(item => {
    totalAmount += item.price * item.quantity;
    const div = document.createElement("div");
    div.className = "checkout-item";
    div.innerHTML = `
      <p>${item.name} - ₹${item.price.toFixed(2)} × ${item.quantity} = ₹${(item.price * item.quantity).toFixed(2)}</p>
    `;
    container.appendChild(div);
  });

  document.getElementById("checkout-total").textContent = totalAmount.toFixed(2);
  updateCartCount();
}

// ---- Confirm Order ----
function confirmOrder() {
  const cart = getCart();
  if (!cart.length) {
    alert("Your cart is empty!");
    return;
  }

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();
  const payment = document.getElementById("payment").value;

  if (!name || !email || !address || !payment) {
    alert("Please fill all shipping details.");
    return;
  }

  const total = document.getElementById("checkout-total").textContent;

  alert(`✅ Thank you, ${name}! Your order of ₹${total} has been confirmed.`);

  // Clear cart
  localStorage.removeItem("cart");
  renderCheckout();
  updateCartCount();

  // Redirect home after short delay
  setTimeout(() => {
    window.location.href = "index.html";
  }, 1500);
}

// ---- Initial load ----
document.addEventListener("DOMContentLoaded", () => {
  const user = getUser();

  // Redirect if not logged in
  if (!user) {
    alert("You must be logged in to checkout.");
    window.location.href = "auth.html";
    return;
  }

  // Show logged in user info
  const userInfo = document.getElementById("checkout-user");
  userInfo.textContent = `Logged in as: ${user.name} (${user.email})`;

  renderCheckout();

  // Attach confirm order handler
  document.getElementById("confirm-btn").addEventListener("click", confirmOrder);
});
