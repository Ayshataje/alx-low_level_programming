// ============== STATE ==============
let cart = [];

// ============== DOM REFS ==============
const productGrid = document.getElementById("productGrid");
const reviewsGrid = document.getElementById("reviewsGrid");
const cartSidebar = document.getElementById("cartSidebar");
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const cartClose = document.getElementById("cartClose");
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");
const langToggle = document.getElementById("langToggle");
const newsletterForm = document.getElementById("newsletterForm");

// ============== RENDER PRODUCTS ==============
function renderProducts(lang) {
  const isAr = lang === "ar";
  productGrid.innerHTML = products
    .map(
      (p) => `
    <div class="product-card" data-id="${p.id}">
      <div class="product-image">${p.emoji}</div>
      <span class="product-category">${isAr ? p.categoryAr : p.category}</span>
      <h3>${isAr ? p.nameAr : p.name}</h3>
      <p class="product-desc">${isAr ? p.descAr : p.desc}</p>
      <p class="product-price">QAR ${p.price}</p>
      <button class="add-to-cart" data-id="${p.id}">
        ${isAr ? "أضف إلى السلة" : "Add to Cart"}
      </button>
    </div>`
    )
    .join("");
}

// ============== RENDER REVIEWS ==============
function renderReviews(lang) {
  const isAr = lang === "ar";
  reviewsGrid.innerHTML = reviews
    .map(
      (r) => `
    <div class="review-card">
      <div class="review-stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div>
      <blockquote>"${isAr ? r.textAr : r.text}"</blockquote>
      <p class="review-author">— ${isAr ? r.nameAr : r.name}</p>
    </div>`
    )
    .join("");
}

// ============== CART ==============
function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = count;

  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="cart-empty">${currentLang === "ar" ? "عربة التسوق فارغة." : "Your cart is empty."}</p>`;
    cartTotal.textContent = "QAR 0";
    return;
  }

  const isAr = currentLang === "ar";
  let total = 0;
  cartItems.innerHTML = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.id);
      const itemTotal = product.price * item.qty;
      total += itemTotal;
      return `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-img">${product.emoji}</div>
      <div class="cart-item-info">
        <h4>${isAr ? product.nameAr : product.name}</h4>
        <p>QAR ${product.price}</p>
        <div class="cart-item-qty">
          <button class="qty-minus" data-id="${item.id}">−</button>
          <span>${item.qty}</span>
          <button class="qty-plus" data-id="${item.id}">+</button>
        </div>
        <button class="cart-item-remove" data-id="${item.id}">
          ${isAr ? "إزالة" : "Remove"}
        </button>
      </div>
      <div style="font-weight:600">QAR ${itemTotal}</div>
    </div>`;
    })
    .join("");

  cartTotal.textContent = `QAR ${total}`;
}

function addToCart(id) {
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  updateCartUI();
  showToast(currentLang === "ar" ? "تمت الإضافة إلى السلة!" : "Added to cart!");
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (item) {
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(id);
    } else {
      updateCartUI();
    }
  }
}

function openCart() {
  cartSidebar.classList.add("open");
  cartOverlay.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartSidebar.classList.remove("open");
  cartOverlay.classList.remove("show");
  document.body.style.overflow = "";
}

// ============== TOAST ==============
function showToast(msg) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// ============== EVENT DELEGATION ==============
document.addEventListener("click", (e) => {
  const addBtn = e.target.closest(".add-to-cart");
  if (addBtn) {
    const id = parseInt(addBtn.dataset.id);
    addToCart(id);
    return;
  }

  const minus = e.target.closest(".qty-minus");
  if (minus) {
    changeQty(parseInt(minus.dataset.id), -1);
    return;
  }

  const plus = e.target.closest(".qty-plus");
  if (plus) {
    changeQty(parseInt(plus.dataset.id), 1);
    return;
  }

  const remove = e.target.closest(".cart-item-remove");
  if (remove) {
    removeFromCart(parseInt(remove.dataset.id));
    return;
  }
});

// ============== CART EVENTS ==============
document.querySelector(".cart-link").addEventListener("click", (e) => {
  e.preventDefault();
  openCart();
});
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

// ============== HAMBURGER ==============
hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("active");
  navLinks.classList.toggle("open");
});
navLinks.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => {
    hamburger.classList.remove("active");
    navLinks.classList.remove("open");
  });
});

// ============== LANGUAGE TOGGLE ==============
langToggle.addEventListener("click", () => {
  const newLang = currentLang === "en" ? "ar" : "en";
  setLang(newLang);
  updateCartUI();
});

// ============== NEWSLETTER ==============
newsletterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("newsletterEmail").value.trim();
  if (email) {
    showToast(currentLang === "ar" ? "شكرًا لك! تم الاشتراك بنجاح." : "Thank you! Subscribed successfully.");
    newsletterForm.reset();
  }
});

// ============== SMOOTH NAV SCROLL SHADOW ==============
window.addEventListener("scroll", () => {
  const navbar = document.querySelector(".navbar");
  navbar.style.borderBottomColor =
    window.scrollY > 10 ? "var(--color-border)" : "transparent";
});

// ============== INIT ==============
renderProducts("en");
renderReviews("en");
updateCartUI();
