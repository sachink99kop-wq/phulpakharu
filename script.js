const defaultProducts = [
  { id: 1, name: "Rainbow Pocket Tee Set", age: "2-3", category: "unisex", price: 599, color: "#ffe4a5", type: "tee" },
  { id: 2, name: "Garden Twirl Dress", age: "4-5", category: "girls", price: 799, color: "#ffd7de", type: "dress" },
  { id: 3, name: "Little Explorer Dungarees", age: "2-3", category: "boys", price: 899, color: "#cfe7fb", type: "overalls" },
  { id: 4, name: "Cloud Soft Pajama Pair", age: "6", category: "unisex", price: 699, color: "#caeee4", type: "pajama" },
  { id: 5, name: "Picnic Shirt & Shorts", age: "4-5", category: "boys", price: 749, color: "#f9d7b8", type: "set" },
  { id: 6, name: "Berry Bow Romper", age: "2-3", category: "girls", price: 699, color: "#f6c8d6", type: "romper" },
  { id: 7, name: "Navy Play Chinos", age: "6", category: "boys", price: 649, color: "#d8e2ef", type: "pants" },
  { id: 8, name: "Mint Weekend Hoodie", age: "4-5", category: "unisex", price: 849, color: "#c9eadf", type: "hoodie" }
];

const productStoreKey = "phulpankharu-products";
const legacyProductStoreKey = "tinythread-products";
const orderStoreKey = "phulpankharu-orders";
const legacyOrderStoreKey = "tinythread-orders";
const userStoreKey = "phulpankharu-user";

let products = loadProducts();

const state = {
  age: "all",
  category: "all",
  search: "",
  sort: "featured",
  cart: []
};

const grid = document.querySelector("#productGrid");
const resultCount = document.querySelector("#resultCount");
const searchBox = document.querySelector("#searchBox");
const sortSelect = document.querySelector("#sortSelect");
const cartButton = document.querySelector(".cart-button");
const cartPanel = document.querySelector("#cartPanel");
const closeCart = document.querySelector(".close-cart");
const cartCount = document.querySelector("#cartCount");
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const checkoutButton = document.querySelector(".checkout");
const checkoutModal = document.querySelector("#checkoutModal");
const closeCheckout = document.querySelector(".close-checkout");
const checkoutForm = document.querySelector("#checkoutForm");
const checkoutSummary = document.querySelector("#checkoutSummary");
const orderMessage = document.querySelector("#orderMessage");
const upiBox = document.querySelector("#upiBox");
const paidConfirm = document.querySelector("#paidConfirm");
const contactForm = document.querySelector(".contact-form");
const contactMessageStatus = document.querySelector("#contactMessageStatus");

function loadProducts() {
  const legacyProducts = localStorage.getItem(legacyProductStoreKey);
  if (!localStorage.getItem(productStoreKey) && legacyProducts) {
    localStorage.setItem(productStoreKey, legacyProducts);
  }

  const saved = localStorage.getItem(productStoreKey);
  if (!saved) {
    localStorage.setItem(productStoreKey, JSON.stringify(defaultProducts));
    return defaultProducts;
  }

  try {
    return JSON.parse(saved);
  } catch {
    localStorage.setItem(productStoreKey, JSON.stringify(defaultProducts));
    return defaultProducts;
  }
}

function formatPrice(price) {
  return `INR ${Number(price).toLocaleString("en-IN")}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function productSvg(type) {
  const shapes = {
    tee: '<path d="M42 32 60 20h40l18 12-12 22-12-6v66H66V48l-12 6Z" fill="#ffffff"/><path d="M66 48h28" stroke="#ee6d63" stroke-width="8" stroke-linecap="round"/>',
    dress: '<path d="M65 24h30l10 32 24 58H31l24-58Z" fill="#ffffff"/><path d="M55 56h50" stroke="#ee6d63" stroke-width="8" stroke-linecap="round"/>',
    overalls: '<path d="M58 22h44v94H74V70H58v46H30V22h20v32h8Z" fill="#ffffff"/><circle cx="70" cy="44" r="4" fill="#4d8fc8"/><circle cx="90" cy="44" r="4" fill="#4d8fc8"/>',
    pajama: '<path d="M42 26h76v42H86v48H66V68H42Z" fill="#ffffff"/><path d="M50 44h60M50 58h60" stroke="#70c6ad" stroke-width="6" stroke-linecap="round"/>',
    set: '<path d="M42 26h76v38H42Z" fill="#ffffff"/><path d="M48 76h28l-4 40H40Zm36 0h28l8 40H88Z" fill="#ffffff"/>',
    romper: '<path d="M55 24h50l12 42-17 50H60L43 66Z" fill="#ffffff"/><path d="M62 52h36" stroke="#ee6d63" stroke-width="8" stroke-linecap="round"/>',
    pants: '<path d="M47 24h66l-7 92H82L80 58l-2 58H54Z" fill="#ffffff"/><path d="M54 42h52" stroke="#16395b" stroke-width="7" stroke-linecap="round"/>',
    hoodie: '<path d="M58 44c0-16 44-16 44 0l18 20-16 18-8-7v41H64V75l-8 7-16-18Z" fill="#ffffff"/><path d="M68 46c2 12 22 12 24 0" stroke="#70c6ad" stroke-width="7" stroke-linecap="round"/>'
  };

  return `<svg viewBox="0 0 160 140" aria-hidden="true">${shapes[type] || shapes.tee}</svg>`;
}

function productArtwork(product) {
  if (product.image) {
    return `<img class="product-photo" src="${product.image}" alt="${escapeHtml(product.name)}">`;
  }

  return productSvg(product.type);
}

function visibleProducts() {
  const search = state.search.trim().toLowerCase();
  const filtered = products.filter((product) => {
    const ageMatch = state.age === "all" || product.age === state.age;
    const categoryMatch = state.category === "all" || product.category === state.category;
    const searchMatch = !search || product.name.toLowerCase().includes(search) || product.type.includes(search);
    return ageMatch && categoryMatch && searchMatch;
  });

  if (state.sort === "low") {
    return [...filtered].sort((a, b) => a.price - b.price);
  }

  if (state.sort === "high") {
    return [...filtered].sort((a, b) => b.price - a.price);
  }

  return filtered;
}

function renderProducts() {
  const items = visibleProducts();
  resultCount.textContent = `${items.length} item${items.length === 1 ? "" : "s"}`;

  grid.innerHTML = items.map((product) => `
    <article class="product-card">
      <div class="product-art" style="background:${product.color || "#ffe4a5"}">
        ${productArtwork(product)}
      </div>
      <div class="product-info">
        <div class="product-meta">
          <span>${escapeHtml(product.category)}</span>
          <span>${escapeHtml(product.age)} yrs</span>
        </div>
        <div class="product-title">${escapeHtml(product.name)}</div>
        <div class="product-buy">
          <strong>${formatPrice(product.price)}</strong>
          <button class="add-button" type="button" data-id="${product.id}">Add</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  cartCount.textContent = state.cart.length;
  const total = state.cart.reduce((sum, item) => sum + Number(item.price), 0);
  cartTotal.textContent = formatPrice(total);
  cartItems.innerHTML = state.cart.length
    ? state.cart.map((item) => `
      <div class="cart-item">
        <span>${escapeHtml(item.name)}</span>
        <strong>${formatPrice(item.price)}</strong>
      </div>
    `).join("")
    : "<p>Your cart is empty.</p>";
}

function openCheckout() {
  if (!state.cart.length) {
    cartItems.innerHTML = "<p>Add at least one product before checkout.</p>";
    return;
  }

  const total = state.cart.reduce((sum, item) => sum + Number(item.price), 0);
  checkoutSummary.innerHTML = `
    <strong>Order Summary</strong>
    <span>${state.cart.length} item${state.cart.length === 1 ? "" : "s"} selected</span>
    <span>Total: ${formatPrice(total)}</span>
  `;
  orderMessage.textContent = "";
  paidConfirm.checked = false;
  const savedUser = JSON.parse(localStorage.getItem(userStoreKey) || "null");
  if (savedUser) {
    checkoutForm.elements.name.value = savedUser.name || "";
    checkoutForm.elements.phone.value = savedUser.phone || "";
    checkoutForm.elements.address.value = savedUser.address || "";
  }
  checkoutModal.hidden = false;
}

function saveOrder(order) {
  const legacyOrders = localStorage.getItem(legacyOrderStoreKey);
  if (!localStorage.getItem(orderStoreKey) && legacyOrders) {
    localStorage.setItem(orderStoreKey, legacyOrders);
  }

  const orders = JSON.parse(localStorage.getItem(orderStoreKey) || "[]");
  orders.push(order);
  localStorage.setItem(orderStoreKey, JSON.stringify(orders));
}

document.querySelectorAll(".chip-group").forEach((group) => {
  group.addEventListener("click", (event) => {
    const button = event.target.closest(".chip");
    if (!button) return;

    group.querySelectorAll(".chip").forEach((chip) => chip.classList.remove("active"));
    button.classList.add("active");
    state[group.dataset.filterGroup] = button.dataset.value;
    renderProducts();
  });
});

searchBox.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderProducts();
});

sortSelect.addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderProducts();
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-button");
  if (!button) return;

  const product = products.find((item) => Number(item.id) === Number(button.dataset.id));
  state.cart.push(product);
  renderCart();
  cartPanel.hidden = false;
  cartButton.setAttribute("aria-expanded", "true");
});

cartButton.addEventListener("click", () => {
  cartPanel.hidden = !cartPanel.hidden;
  cartButton.setAttribute("aria-expanded", String(!cartPanel.hidden));
});

closeCart.addEventListener("click", () => {
  cartPanel.hidden = true;
  cartButton.setAttribute("aria-expanded", "false");
});

checkoutButton.addEventListener("click", openCheckout);

closeCheckout.addEventListener("click", () => {
  checkoutModal.hidden = true;
});

checkoutModal.addEventListener("click", (event) => {
  if (event.target === checkoutModal) {
    checkoutModal.hidden = true;
  }
});

checkoutForm.addEventListener("change", (event) => {
  if (event.target.name !== "payment") return;
  upiBox.hidden = event.target.value !== "upi";
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(checkoutForm);
  const payment = formData.get("payment");

  if (payment === "upi" && !paidConfirm.checked) {
    orderMessage.textContent = "Please confirm UPI payment after scanning the QR code.";
    return;
  }

  const order = {
    id: `PP-${Date.now()}`,
    name: formData.get("name"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    payment,
    items: state.cart,
    total: state.cart.reduce((sum, item) => sum + Number(item.price), 0),
    status: payment === "cod" ? "Booked - Cash on Delivery" : "Booked - UPI Paid",
    createdAt: new Date().toISOString()
  };

  saveOrder(order);
  state.cart = [];
  renderCart();
  checkoutForm.reset();
  upiBox.hidden = false;
  orderMessage.textContent = `Order booked successfully. Order ID: ${order.id}`;
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  event.currentTarget.reset();
  contactMessageStatus.textContent = "Thank you. Aniket Ghambir will contact you soon.";
});

window.addEventListener("storage", (event) => {
  if (event.key === productStoreKey) {
    products = loadProducts();
    renderProducts();
  }
});

renderProducts();
renderCart();
