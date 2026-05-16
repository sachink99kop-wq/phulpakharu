const productStoreKey = "phulpankharu-products";
const legacyProductStoreKey = "tinythread-products";
const orderStoreKey = "phulpankharu-orders";
const legacyOrderStoreKey = "tinythread-orders";
const userStoreKey = "phulpankharu-user";
const usersStoreKey = "phulpankharu-users";
const sessionKey = "phulpankharu-admin-session";
const legacySessionKey = "tinythread-admin-session";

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

const loginPanel = document.querySelector("#loginPanel");
const adminPanel = document.querySelector("#products");
const ordersPanel = document.querySelector("#orders");
const usersPanel = document.querySelector("#user-detail");
const loginForm = document.querySelector("#loginForm");
const loginMessage = document.querySelector("#loginMessage");
const logoutButton = document.querySelector("#logoutButton");
const productForm = document.querySelector("#productForm");
const clearForm = document.querySelector("#clearForm");
const adminProducts = document.querySelector("#adminProducts");
const ordersList = document.querySelector("#ordersList");
const usersList = document.querySelector("#usersList");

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

function saveProducts(products) {
  localStorage.setItem(productStoreKey, JSON.stringify(products));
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

function readImage(file) {
  return new Promise((resolve) => {
    if (!file || !file.size) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

function showAdmin() {
  if (localStorage.getItem(legacySessionKey) === "true") {
    localStorage.setItem(sessionKey, "true");
  }

  const loggedIn = localStorage.getItem(sessionKey) === "true";
  loginPanel.hidden = loggedIn;
  adminPanel.hidden = !loggedIn;
  ordersPanel.hidden = !loggedIn;
  usersPanel.hidden = !loggedIn;
  logoutButton.hidden = !loggedIn;
  if (loggedIn) {
    renderProducts();
    renderOrders();
    renderUsers();
  }
}

function renderProducts() {
  const products = loadProducts();
  adminProducts.innerHTML = products.map((product) => {
    const thumb = product.image
      ? `<img src="${product.image}" alt="${escapeHtml(product.name)}">`
      : `<span class="admin-thumb">${escapeHtml(product.name.slice(0, 2).toUpperCase())}</span>`;

    return `
      <article class="admin-row">
        ${thumb}
        <div>
          <strong>${escapeHtml(product.name)}</strong>
          <p>${escapeHtml(product.category)} | ${escapeHtml(product.age)} yrs | ${formatPrice(product.price)}</p>
        </div>
        <button class="add-button" type="button" data-edit="${product.id}">Edit</button>
      </article>
    `;
  }).join("");
}

function renderOrders() {
  const legacyOrders = localStorage.getItem(legacyOrderStoreKey);
  if (!localStorage.getItem(orderStoreKey) && legacyOrders) {
    localStorage.setItem(orderStoreKey, legacyOrders);
  }

  const orders = JSON.parse(localStorage.getItem(orderStoreKey) || "[]").reverse();
  ordersList.innerHTML = orders.length
    ? orders.map((order) => `
      <article class="admin-row">
        <span class="admin-thumb">OD</span>
        <div>
          <strong>${escapeHtml(order.id)} - ${escapeHtml(order.name)}</strong>
          <p>${escapeHtml(order.phone)} | ${escapeHtml(order.payment.toUpperCase())} | ${formatPrice(order.total)}</p>
          <p>${escapeHtml(order.address)}</p>
        </div>
        <span>${escapeHtml(order.status)}</span>
      </article>
    `).join("")
    : "<p>No orders booked yet.</p>";
}

function loadUsers() {
  const users = JSON.parse(localStorage.getItem(usersStoreKey) || "[]");
  const latestUser = JSON.parse(localStorage.getItem(userStoreKey) || "null");
  if (!latestUser) return users;

  const alreadySaved = users.some((user) => user.phone === latestUser.phone);
  if (alreadySaved) return users;

  const nextUsers = [{ ...latestUser, savedAt: latestUser.savedAt || new Date().toISOString() }, ...users];
  localStorage.setItem(usersStoreKey, JSON.stringify(nextUsers));
  return nextUsers;
}

function renderUsers() {
  const users = loadUsers();
  usersList.innerHTML = users.length
    ? users.map((user) => `
      <article class="admin-row">
        <span class="admin-thumb">US</span>
        <div>
          <strong>${escapeHtml(user.name || "Customer")}</strong>
          <p>Phone: ${escapeHtml(user.phone || "-")}</p>
          <p>Address: ${escapeHtml(user.address || "-")}</p>
        </div>
        <span>${user.savedAt ? new Date(user.savedAt).toLocaleDateString("en-IN") : "Saved"}</span>
      </article>
    `).join("")
    : "<p>No saved user details yet.</p>";
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(loginForm);
  const username = String(data.get("username")).trim().toLowerCase();
  const password = String(data.get("password")).trim();

  if (username === "aniket" && password === "9960996099") {
    localStorage.setItem(sessionKey, "true");
    loginForm.reset();
    loginMessage.textContent = "";
    showAdmin();
    return;
  }

  loginMessage.textContent = "Invalid login. Use owner username and phone password.";
});

logoutButton.addEventListener("click", () => {
  localStorage.removeItem(sessionKey);
  showAdmin();
});

adminProducts.addEventListener("click", (event) => {
  const button = event.target.closest("[data-edit]");
  if (!button) return;

  const product = loadProducts().find((item) => Number(item.id) === Number(button.dataset.edit));
  productForm.elements.id.value = product.id;
  productForm.elements.name.value = product.name;
  productForm.elements.price.value = product.price;
  productForm.elements.age.value = product.age;
  productForm.elements.category.value = product.category;
  productForm.elements.type.value = product.type;
  productForm.scrollIntoView({ behavior: "smooth", block: "center" });
});

clearForm.addEventListener("click", () => {
  productForm.reset();
  productForm.elements.id.value = "";
});

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(productForm);
  const products = loadProducts();
  const id = data.get("id") ? Number(data.get("id")) : Date.now();
  const current = products.find((product) => Number(product.id) === id);
  const image = await readImage(data.get("image"));
  const product = {
    id,
    name: data.get("name"),
    price: Number(data.get("price")),
    age: data.get("age"),
    category: data.get("category"),
    type: data.get("type"),
    color: current?.color || "#ffe4a5",
    image: image || current?.image || ""
  };

  const nextProducts = current
    ? products.map((item) => Number(item.id) === id ? product : item)
    : [product, ...products];

  saveProducts(nextProducts);
  productForm.reset();
  renderProducts();
});

showAdmin();
