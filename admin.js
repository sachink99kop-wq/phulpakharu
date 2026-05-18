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
const billingPanel = document.querySelector("#billing");
const loginForm = document.querySelector("#loginForm");
const loginMessage = document.querySelector("#loginMessage");
const logoutButton = document.querySelector("#logoutButton");
const productForm = document.querySelector("#productForm");
const clearForm = document.querySelector("#clearForm");
const adminProducts = document.querySelector("#adminProducts");
const ordersList = document.querySelector("#ordersList");
const usersList = document.querySelector("#usersList");
const billingSummary = document.querySelector("#billingSummary");
const billingList = document.querySelector("#billingList");
const billTableBody = document.querySelector("#billTableBody");
const billGrandTotal = document.querySelector("#billGrandTotal");
const scannerVideo = document.querySelector("#scannerVideo");
const scannerCanvas = document.querySelector("#scannerCanvas");
const scannerViewport = document.querySelector("#scannerViewport");
const scannerStatus = document.querySelector("#scannerStatus");
const startScannerBtn = document.querySelector("#startScanner");
const stopScannerBtn = document.querySelector("#stopScanner");
const productSelect = document.querySelector("#productSelect");
const manualAddBtn = document.querySelector("#manualAdd");
const billForm = document.querySelector("#billForm");
const billClearBtn = document.querySelector("#billClear");
const billPrintModal = document.querySelector("#billPrintModal");
const billReceipt = document.querySelector("#billReceipt");
const printBillBtn = document.querySelector("#printBill");
const closeBillModalBtn = document.querySelector("#closeBillModal");

const billStoreKey = "phulpankharu-bills";
let currentBillItems = [];
let scannerStream = null;
let scanInterval = null;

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
  billingPanel.hidden = !loggedIn;
  logoutButton.hidden = !loggedIn;
  if (loggedIn) {
    renderProducts();
    renderOrders();
    renderUsers();
    renderBilling();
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

function loadBills() {
  return JSON.parse(localStorage.getItem(billStoreKey) || "[]");
}

function saveBills(bills) {
  localStorage.setItem(billStoreKey, JSON.stringify(bills));
}

function renderBilling() {
  const bills = loadBills();
  const orders = JSON.parse(localStorage.getItem(orderStoreKey) || "[]");
  const allTransactions = [...bills, ...orders];
  const totalRevenue = allTransactions.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayRevenue = allTransactions
    .filter((o) => (o.createdAt || "").slice(0, 10) === todayStr)
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const cashTotal = [
    ...bills.filter((b) => b.payment === "cash"),
    ...orders.filter((o) => o.payment === "cod")
  ].reduce((sum, o) => sum + Number(o.total || 0), 0);
  const upiTotal = allTransactions
    .filter((o) => o.payment === "upi")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  billingSummary.innerHTML = `
    <div class="billing-stat highlight">
      <span class="billing-label">Today</span>
      <strong>${formatPrice(todayRevenue)}</strong>
    </div>
    <div class="billing-stat">
      <span class="billing-label">Total Revenue</span>
      <strong>${formatPrice(totalRevenue)}</strong>
    </div>
    <div class="billing-stat">
      <span class="billing-label">Cash</span>
      <strong>${formatPrice(cashTotal)}</strong>
    </div>
    <div class="billing-stat">
      <span class="billing-label">UPI</span>
      <strong>${formatPrice(upiTotal)}</strong>
    </div>
  `;

  const recentBills = bills.slice().reverse().slice(0, 20);
  billingList.innerHTML = recentBills.length
    ? recentBills.map((bill) => `
      <div class="bill-history-item" data-bill-id="${escapeHtml(bill.id)}">
        <div>
          <strong>${escapeHtml(bill.id)}</strong>
          <p>${escapeHtml(bill.customer || "Walk-in")} &middot; ${escapeHtml(bill.payment.toUpperCase())} &middot; ${bill.items.length} items</p>
          <p>${new Date(bill.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
        <span class="bill-history-amount">${formatPrice(bill.total)}</span>
      </div>
    `).join("")
    : "<p style='color:var(--muted);text-align:center;padding:18px 0'>No bills generated yet.</p>";

  renderBillTable();
  renderProductSelect();
}

function renderProductSelect() {
  const products = loadProducts();
  productSelect.innerHTML = '<option value="">-- Select product --</option>' +
    products.map((p) =>
      `<option value="${p.id}">${escapeHtml(p.name)} — ${formatPrice(p.price)} (${escapeHtml(p.category)}, ${escapeHtml(p.age)} yrs)</option>`
    ).join("");
}

function renderBillTable() {
  if (!currentBillItems.length) {
    billTableBody.innerHTML = '<tr class="bill-empty-row"><td colspan="7">Scan or add products to start billing</td></tr>';
    billGrandTotal.textContent = "INR 0";
    return;
  }

  let grandTotal = 0;
  billTableBody.innerHTML = currentBillItems.map((item, i) => {
    const amount = item.price * item.qty;
    grandTotal += amount;
    return `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${escapeHtml(item.name)}</strong></td>
        <td>${escapeHtml(item.category)} / ${escapeHtml(item.age)} yrs</td>
        <td>${formatPrice(item.price)}</td>
        <td>
          <div class="bill-qty-control">
            <button type="button" class="bill-qty-btn" data-qty-action="dec" data-idx="${i}">-</button>
            <span class="bill-qty-val">${item.qty}</span>
            <button type="button" class="bill-qty-btn" data-qty-action="inc" data-idx="${i}">+</button>
          </div>
        </td>
        <td><strong>${formatPrice(amount)}</strong></td>
        <td><button type="button" class="bill-remove-btn" data-remove="${i}">&times;</button></td>
      </tr>
    `;
  }).join("");

  billGrandTotal.textContent = formatPrice(grandTotal);
}

function addProductToBill(product) {
  const existing = currentBillItems.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    currentBillItems.push({ ...product, qty: 1 });
  }
  renderBillTable();
}

function findProductByCode(code) {
  const trimmed = code.trim();
  if (!trimmed) return null;
  const products = loadProducts();
  const byId = products.find((p) => String(p.id) === trimmed);
  if (byId) return byId;
  const lower = trimmed.toLowerCase();
  return products.find((p) => p.name.toLowerCase().includes(lower));
}

async function startScanner() {
  try {
    scannerStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } }
    });
    scannerVideo.srcObject = scannerStream;
    scannerViewport.hidden = false;
    startScannerBtn.hidden = true;
    stopScannerBtn.hidden = false;
    scannerStatus.textContent = "Camera active — point at barcode or QR code";
    scannerStatus.className = "scanner-status";

    const ctx = scannerCanvas.getContext("2d", { willReadFrequently: true });

    scanInterval = setInterval(() => {
      if (!scannerVideo.videoWidth) return;
      scannerCanvas.width = scannerVideo.videoWidth;
      scannerCanvas.height = scannerVideo.videoHeight;
      ctx.drawImage(scannerVideo, 0, 0);

      if (typeof BarcodeDetector !== "undefined") {
        const detector = new BarcodeDetector();
        detector.detect(scannerCanvas).then((barcodes) => {
          if (barcodes.length > 0) {
            handleScannedCode(barcodes[0].rawValue);
          }
        }).catch(() => {});
      }
    }, 500);
  } catch (err) {
    scannerStatus.textContent = "Camera access denied. Use manual entry or check permissions.";
    scannerStatus.className = "scanner-status error";
  }
}

function stopScanner() {
  if (scanInterval) {
    clearInterval(scanInterval);
    scanInterval = null;
  }
  if (scannerStream) {
    scannerStream.getTracks().forEach((track) => track.stop());
    scannerStream = null;
  }
  scannerVideo.srcObject = null;
  scannerViewport.hidden = true;
  startScannerBtn.hidden = false;
  stopScannerBtn.hidden = true;
  scannerStatus.textContent = "Camera stopped. Use manual entry or restart camera.";
  scannerStatus.className = "scanner-status";
}

function handleScannedCode(code) {
  const product = findProductByCode(code);
  if (product) {
    addProductToBill(product);
    scannerStatus.textContent = `Added: ${product.name}`;
    scannerStatus.className = "scanner-status success";
  } else {
    scannerStatus.textContent = `No product found for code: "${code}"`;
    scannerStatus.className = "scanner-status error";
  }
}

function generateReceipt(bill) {
  const itemsRows = bill.items.map((item, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(item.name)}</td>
      <td style="text-align:center">${item.qty}</td>
      <td style="text-align:right">${formatPrice(item.price)}</td>
      <td style="text-align:right">${formatPrice(item.price * item.qty)}</td>
    </tr>
  `).join("");

  return `
    <div class="receipt-header">
      <h3>PhulPankharu</h3>
      <p>Kids Clothing Store</p>
      <p>Boys &amp; Girls — Ages 2 to 6</p>
    </div>
    <div class="receipt-meta">
      <span>Bill No:</span><strong>${escapeHtml(bill.id)}</strong>
      <span>Date:</span><strong>${new Date(bill.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</strong>
      <span>Customer:</span><strong>${escapeHtml(bill.customer || "Walk-in")}</strong>
      <span>Phone:</span><strong>${escapeHtml(bill.phone || "-")}</strong>
      <span>Payment:</span><strong>${escapeHtml(bill.payment.toUpperCase())}</strong>
    </div>
    <table class="receipt-items-table">
      <thead>
        <tr><th>#</th><th>Item</th><th>Qty</th><th style="text-align:right">Rate</th><th style="text-align:right">Amt</th></tr>
      </thead>
      <tbody>${itemsRows}</tbody>
      <tfoot>
        <tr class="receipt-total-row">
          <td colspan="3"></td>
          <td style="text-align:right">TOTAL</td>
          <td style="text-align:right">${formatPrice(bill.total)}</td>
        </tr>
      </tfoot>
    </table>
    <div class="receipt-footer">
      <p>Thank you for shopping at PhulPankharu!</p>
      <p>Exchange within 7 days with bill</p>
    </div>
  `;
}

manualAddBtn.addEventListener("click", () => {
  const id = productSelect.value;
  if (!id) return;
  const product = loadProducts().find((p) => String(p.id) === id);
  if (product) {
    addProductToBill(product);
    scannerStatus.textContent = `Added: ${product.name}`;
    scannerStatus.className = "scanner-status success";
  }
  productSelect.value = "";
});

startScannerBtn.addEventListener("click", startScanner);
stopScannerBtn.addEventListener("click", stopScanner);

billTableBody.addEventListener("click", (e) => {
  const qtyBtn = e.target.closest("[data-qty-action]");
  if (qtyBtn) {
    const idx = Number(qtyBtn.dataset.idx);
    if (qtyBtn.dataset.qtyAction === "inc") {
      currentBillItems[idx].qty += 1;
    } else if (currentBillItems[idx].qty > 1) {
      currentBillItems[idx].qty -= 1;
    } else {
      currentBillItems.splice(idx, 1);
    }
    renderBillTable();
    return;
  }

  const removeBtn = e.target.closest("[data-remove]");
  if (removeBtn) {
    currentBillItems.splice(Number(removeBtn.dataset.remove), 1);
    renderBillTable();
  }
});

billForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!currentBillItems.length) {
    scannerStatus.textContent = "Add at least one product before generating bill.";
    scannerStatus.className = "scanner-status error";
    return;
  }

  const data = new FormData(billForm);
  const bill = {
    id: `BL-${Date.now()}`,
    customer: data.get("custName"),
    phone: data.get("custPhone"),
    payment: data.get("custPayment"),
    items: currentBillItems.map((item) => ({ id: item.id, name: item.name, price: item.price, qty: item.qty, category: item.category, age: item.age })),
    total: currentBillItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    createdAt: new Date().toISOString()
  };

  const bills = loadBills();
  bills.push(bill);
  saveBills(bills);

  billReceipt.innerHTML = generateReceipt(bill);
  billPrintModal.hidden = false;

  currentBillItems = [];
  billForm.reset();
  renderBilling();
});

billClearBtn.addEventListener("click", () => {
  currentBillItems = [];
  billForm.reset();
  renderBillTable();
  scannerStatus.textContent = "Bill cleared. Scan or add products to start.";
  scannerStatus.className = "scanner-status";
});

printBillBtn.addEventListener("click", () => {
  const printWindow = window.open("", "_blank", "width=420,height=600");
  printWindow.document.write(`
    <html><head><title>PhulPankharu Receipt</title>
    <style>
      body{font-family:monospace,sans-serif;margin:20px;font-size:13px;color:#16395b}
      h3{margin:0 0 4px;font-size:18px}
      p{margin:2px 0}
      table{width:100%;border-collapse:collapse;margin:10px 0}
      th,td{padding:4px 6px;text-align:left;border-bottom:1px solid #ddd;font-size:12px}
      th{border-bottom:2px solid #16395b;font-size:11px;text-transform:uppercase}
      .total td{border-top:2px solid #16395b;border-bottom:none;font-weight:bold;font-size:14px}
      .center{text-align:center}
      .right{text-align:right}
      .dashed{border-top:2px dashed #ccc;padding-top:10px;margin-top:10px}
    </style></head><body>${billReceipt.innerHTML}</body></html>
  `);
  printWindow.document.close();
  printWindow.print();
});

closeBillModalBtn.addEventListener("click", () => {
  billPrintModal.hidden = true;
});

billPrintModal.addEventListener("click", (e) => {
  if (e.target === billPrintModal) billPrintModal.hidden = true;
});

billingList.addEventListener("click", (e) => {
  const item = e.target.closest("[data-bill-id]");
  if (!item) return;
  const bill = loadBills().find((b) => b.id === item.dataset.billId);
  if (!bill) return;
  billReceipt.innerHTML = generateReceipt(bill);
  billPrintModal.hidden = false;
});

showAdmin();
