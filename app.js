// Hamburger menu toggle
const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("nav-menu");

hamburger.addEventListener("click", () => {
  navMenu.classList.toggle("active");
});

// Product Grid Dynamic Fetch
const productGrid = document.getElementById("product-grid");

// Loading message
const loadingMsg = document.createElement("div");
loadingMsg.id = "loading";
loadingMsg.textContent = "Loading products...";
productGrid.appendChild(loadingMsg);

// Fetch products from FakeStore API
fetch("https://fakestoreapi.com/products")
  .then(res => res.json())
  .then(products => {
    loadingMsg.remove();
    products.forEach(product => {
      const card = document.createElement("div");
      card.classList.add("product-card");
      card.innerHTML = `
        <img src="${product.image}" alt="${product.title}">
        <h3>${product.title}</h3>
        <p class="price">$${product.price}</p>
        <button>Add to Cart</button>
      `;
      productGrid.appendChild(card);
    });
  })
  .catch(err => {
    loadingMsg.remove();
    const errorMsg = document.createElement("div");
    errorMsg.id = "error";
    errorMsg.textContent = "Failed to load products. Try again later.";
    productGrid.appendChild(errorMsg);
    console.error("Error fetching products:", err);
  });
