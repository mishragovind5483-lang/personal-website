
// =====================================
// PARAG RESTAURANT CONFIGURATION
// =====================================

const RESTAURANT = {
  name: "PARAG RESTAURANT",
  managerWhatsApp: "91XXXXXXXXXX",
  upiId: "yourupi@bank",
  gstRate: 5
};

// =====================================
// MENU ITEMS
// Replace these sample items and prices
// with the restaurant's actual menu.
// =====================================

const menuItems = [
  { id: 1, name: "Paneer Butter Masala", category: "Main Course", price: 220 },
  { id: 2, name: "Shahi Paneer", category: "Main Course", price: 240 },
  { id: 3, name: "Dal Makhani", category: "Main Course", price: 180 },
  { id: 4, name: "Mix Veg", category: "Main Course", price: 170 },
  { id: 5, name: "Butter Naan", category: "Bread", price: 40 },
  { id: 6, name: "Tandoori Roti", category: "Bread", price: 20 },
  { id: 7, name: "Veg Biryani", category: "Rice", price: 160 },
  { id: 8, name: "Jeera Rice", category: "Rice", price: 120 },
  { id: 9, name: "Cold Coffee", category: "Drinks", price: 100 },
  { id: 10, name: "Fresh Lime Soda", category: "Drinks", price: 70 }
];

let cart = [];
let tableNo = new URLSearchParams(window.location.search).get("table") || "1";

// =====================================
// DISPLAY TABLE NUMBER
// =====================================

document.getElementById("tableNumber").textContent = tableNo;

// =====================================
// DISPLAY MENU
// =====================================

function displayMenu() {
  const menu = document.getElementById("menu");

  menu.innerHTML = menuItems.map(item => `
    <div class="food-card">
      <p>${item.category}</p>
      <h3>${item.name}</h3>
      <p class="price">₹${item.price}</p>
      <button class="add-btn" onclick="addToCart(${item.id})">
        Add to Cart +
      </button>
    </div>
  `).join("");
}

// =====================================
// ADD TO CART
// =====================================

function addToCart(id) {
  const item = menuItems.find(food => food.id === id);
  const existing = cart.find(food => food.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...item, quantity: 1 });
  }

  updateCart();
}

// =====================================
// UPDATE CART
// =====================================

function updateCart() {
  const cartItems = document.getElementById("cartItems");

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <p>₹${item.price} × ${item.quantity}</p>
        </div>

        <div>
          <strong>₹${item.price * item.quantity}</strong>
          <button onclick="removeItem(${item.id})">−</button>
          <button onclick="addToCart(${item.id})">+</button>
        </div>
      </div>
    `).join("");
  }

  calculateBill();
}

// =====================================
// REMOVE ITEM
// =====================================

function removeItem(id) {
  const item = cart.find(food => food.id === id);

  if (!item) return;

  if (item.quantity > 1) {
    item.quantity--;
  } else {
    cart = cart.filter(food => food.id !== id);
  }

  updateCart();
}

// =====================================
// CALCULATE BILL
// =====================================

function getBill() {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const gst = subtotal * RESTAURANT.gstRate / 100;
  const total = subtotal + gst;

  return { subtotal, gst, total };
}

function calculateBill() {
  const { subtotal, gst, total } = getBill();

  document.getElementById("subtotal").textContent =
    "₹" + subtotal.toFixed(2);

  document.getElementById("gst").textContent =
    "₹" + gst.toFixed(2);

  document.getElementById("total").textContent =
    "₹" + total.toFixed(2);
}

// =====================================
// CLEAR CART
// =====================================

function clearCart() {
  cart = [];
  updateCart();
}

// =====================================
// GENERATE RECEIPT
// =====================================

function prepareReceipt(payment) {
  const { subtotal, gst, total } = getBill();

  document.getElementById("receiptTable").textContent =
    "Table Number: " + tableNo;

  document.getElementById("receiptDate").textContent =
    "Date: " + new Date().toLocaleString("en-IN");

  document.getElementById("receiptItems").innerHTML =
    cart.map(item => `
      <p>${item.name} × ${item.quantity}
      = ₹${(item.price * item.quantity).toFixed(2)}</p>
    `).join("");

  document.getElementById("receiptSubtotal").textContent =
    "Subtotal: ₹" + subtotal.toFixed(2);

  document.getElementById("receiptGST").textContent =
    "GST (${RESTAURANT.gstRate}%): ₹" + gst.toFixed(2);

  document.getElementById("receiptTotal").textContent =
    "TOTAL: ₹" + total.toFixed(2);

  document.getElementById("receiptPayment").textContent =
    "Payment Method: " + payment;
}

// =====================================
// PLACE ORDER THROUGH WHATSAPP
// =====================================

function placeOrder() {
  if (cart.length === 0) {
    alert("Please add food items first!");
    return;
  }

  const payment = document.querySelector(
    'input[name="payment"]:checked'
  ).value;

  const { subtotal, gst, total } = getBill();

  prepareReceipt(payment);

  let message = `*${RESTAURANT.name}*\n`;
  message += `Ranopali, Ayodhya\n`;
  message += `Table Number: ${tableNo}\n\n`;
  message += `*NEW CUSTOMER ORDER*\n\n`;

  cart.forEach(item => {
    message += `${item.name} x ${item.quantity} = ₹${item.price * item.quantity}\n`;
  });

  message += `\nSubtotal: ₹${subtotal.toFixed(2)}`;
  message += `\nGST: ₹${gst.toFixed(2)}`;
  message += `\n*TOTAL: ₹${total.toFixed(2)}*`;
  message += `\nPayment: ${payment}`;

  if (payment === "UPI") {
    const upiLink =
      `upi://pay?pa=${encodeURIComponent(RESTAURANT.upiId)}` +
      `&pn=${encodeURIComponent(RESTAURANT.name)}` +
      `&am=${total.toFixed(2)}&cu=INR`;

    alert("Your order will be sent to the restaurant. Complete UPI payment separately.");

    window.open(
      "https://wa.me/" + RESTAURANT.managerWhatsApp +
      "?text=" + encodeURIComponent(message),
      "_blank"
    );

    // Customer can use this link to pay.
    document.getElementById("receiptPayment").innerHTML =
      `Payment Method: UPI<br>
      <a href="${upiLink}">Click here to pay ₹${total.toFixed(2)}</a>`;

  } else {
    window.open(
      "https://wa.me/" + RESTAURANT.managerWhatsApp +
      "?text=" + encodeURIComponent(message),
      "_blank"
    );

    alert("Order sent! Please pay at the restaurant counter.");
  }
}

// =====================================
// PRINT BILL
// =====================================

function printBill() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const payment = document.querySelector(
    'input[name="payment"]:checked'
  ).value;

  prepareReceipt(payment);
  window.print();
}

// =====================================
// GENERATE TABLE QR CODE
// =====================================

function generateQR() {
  const selectedTable =
    document.getElementById("qrTable").value;

  const qrContainer =
    document.getElementById("qrcode");

  qrContainer.innerHTML = "";

  // Replace this with the deployed website URL.
  const websiteURL = window.location.origin +
    window.location.pathname;

  const qrURL = websiteURL + "?table=" + selectedTable;

  new QRCode(qrContainer, {
    text: qrURL,
    width: 200,
    height: 200,
    colorDark: "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H
  });
}

// =====================================
// DOWNLOAD QR CODE
// =====================================

function downloadQR() {
  const qr = document.querySelector("#qrcode canvas");

  if (!qr) {
    alert("Generate a QR code first!");
    return;
  }

  const link = document.createElement("a");
  link.download = "Parag-Restaurant-Table-QR.png";
  link.href = qr.toDataURL("image/png");
  link.click();
}

// =====================================
// INITIALIZE WEBSITE
// =====================================

displayMenu();
updateCart();
