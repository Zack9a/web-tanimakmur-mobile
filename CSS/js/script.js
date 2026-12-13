const navbarNav = document.querySelector(".navbar-nav");
const hamburgermenu = document.querySelector("#hamburger-menu");

function setMenuOpen(isOpen) {
  if (!navbarNav || !hamburgermenu) return;

  navbarNav.classList.toggle("active", isOpen);
  hamburgermenu.setAttribute("aria-expanded", String(isOpen));
  hamburgermenu.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
}

const searchButton = document.querySelector("#search");
const searchPanel = document.querySelector("#search-panel");
const searchInput = document.querySelector("#product-search");
const searchStatus = document.querySelector("#search-status");
const productList = document.querySelector("#product-list");
let productCards = [...document.querySelectorAll(".product-card")];
const noProducts = document.querySelector("#no-products");

const cartButton = document.querySelector("#shopping-cart");
const cartPanel = document.querySelector("#cart-panel");
const cartCatalog = document.querySelector("#cart-catalog");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const cartStatus = document.querySelector("#cart-status");
const cartToast = document.querySelector("#cart-toast");
const checkoutDialog = document.querySelector("#checkout-dialog");
const checkoutForm = document.querySelector("#checkout-form");
const checkoutProductName = document.querySelector("#checkout-product-name");
const checkoutUnitPrice = document.querySelector("#checkout-unit-price");
const checkoutQuantity = document.querySelector("#checkout-quantity");
const checkoutTotal = document.querySelector("#checkout-total");
const checkoutStatus = document.querySelector("#checkout-status");

const defaultProducts = {
  "bibit-cabai": { name: "Bibit Cabai", price: 15000, unit: "bungkus", description: "Bibit cabai pilihan untuk ditanam di kebun maupun pot." },
  "bibit-sawi": { name: "Bibit Sawi", price: 25000, unit: "bungkus", description: "Bibit sawi berkualitas yang cocok untuk kebun rumah." },
  "bibit-tomat": { name: "Bibit Tomat", price: 20000, unit: "bungkus", description: "Bibit tomat pilihan untuk ditanam di rumah atau lahan pertanian." },
  "bibit-terong": { name: "Bibit Terong", price: 35000, unit: "bungkus", description: "Bibit terong berkualitas untuk kebun rumah maupun lahan pertanian." },
};
const customProductsStorageKey = "tani-makmur-custom-products";
const productImagesStorageKey = "tani-makmur-product-images";
const cartStorageKey = "tani-makmur-bibit-cart";
const salesStorageKey = "tani-makmur-sales";
const siteContentStorageKey = "tani-makmur-mobile-site-content";
const defaultProductImage = "img/tentang-kami.jpg.jpg";
const defaultSiteContent = {
  heroTitle: "Bibit Sayuran",
  heroHighlight: "Berkualitas",
  heroSuffix: "untuk Kebun Anda",
  heroDescription:
    "Temukan bibit cabai, sawi, tomat, dan terong pilihan untuk memulai kebun di rumah.",
  heroButton: "Lihat Produk",
  catalogDescription:
    "Pilih bibit sayuran berkualitas untuk kebun rumah atau lahan pertanian.",
  aboutHeading: "Tentang Kami",
  aboutSubheading: "Menyediakan bibit berkualitas dan mendukung petani lokal",
  aboutParagraphOne:
    "Tani Makmur membantu Anda mendapatkan bibit sayuran pilihan dari petani mitra dengan mudah.",
  aboutParagraphTwo:
    "Setiap bibit dipilih dengan cermat dan dikemas dengan baik agar siap ditanam. Kami berkomitmen mendukung petani lokal dan membantu masyarakat memulai kebun yang produktif.",
  contactDescription:
    "Ada pertanyaan atau ingin memesan? Kami siap membantu melalui WhatsApp.",
  contactHeading: "Kontak Kami",
  whatsappNumber: "0831 2845 1393",
  email: "info@tanimakmur.com",
  address: "Kotabumi, Lampung Utara, Lampung",
};
let customProducts = [];
let products = { ...defaultProducts };
let productImages = {};
let cart = {};
let cartToastTimer;
let checkoutProductId = null;
let checkoutSaleRecorded = false;

function isValidProductImage(image) {
  return (
    typeof image === "string" &&
    /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(image)
  );
}

function isValidCustomProduct(product) {
  return Boolean(
    product &&
      typeof product === "object" &&
      typeof product.id === "string" &&
      /^custom-[0-9-]+$/.test(product.id) &&
      typeof product.name === "string" &&
      product.name.trim().length > 0 &&
      product.name.length <= 80 &&
      Number.isSafeInteger(product.price) &&
      product.price > 0 &&
      typeof product.unit === "string" &&
      product.unit.trim().length > 0 &&
      product.unit.length <= 24 &&
      typeof product.description === "string" &&
      product.description.trim().length > 0 &&
      product.description.length <= 250 &&
      (product.image === undefined || isValidProductImage(product.image)),
  );
}

function loadCustomProducts() {
  try {
    const savedProducts = JSON.parse(
      localStorage.getItem(customProductsStorageKey) || "[]",
    );
    if (!Array.isArray(savedProducts)) {
      throw new TypeError("Data produk tambahan harus berupa daftar.");
    }

    const validProducts = savedProducts.filter(isValidCustomProduct);
    if (validProducts.length !== savedProducts.length) {
      console.error("Sebagian data produk tambahan tidak valid dan diabaikan.");
    }
    return validProducts;
  } catch (error) {
    console.error("Produk tambahan tidak dapat dibaca.", error);
    return [];
  }
}

function applyCustomProducts(savedProducts) {
  customProducts = savedProducts;
  products = {
    ...defaultProducts,
    ...Object.fromEntries(customProducts.map((product) => [product.id, product])),
  };
}

function loadProductImages() {
  try {
    const savedImages = JSON.parse(
      localStorage.getItem(productImagesStorageKey) || "{}",
    );
    if (!savedImages || typeof savedImages !== "object" || Array.isArray(savedImages)) {
      throw new TypeError("Data gambar produk harus berupa daftar.");
    }

    const validImages = Object.fromEntries(
      Object.entries(savedImages).filter(
        ([id, image]) => defaultProducts[id] && isValidProductImage(image),
      ),
    );
    if (Object.keys(validImages).length !== Object.keys(savedImages).length) {
      console.error("Sebagian gambar produk tidak valid dan diabaikan.");
    }
    return validImages;
  } catch (error) {
    console.error("Gambar produk tersimpan tidak dapat dibaca.", error);
    return {};
  }
}

applyCustomProducts(loadCustomProducts());
productImages = loadProductImages();

try {
  const savedCart = JSON.parse(localStorage.getItem(cartStorageKey) || "{}");
  if (savedCart && typeof savedCart === "object" && !Array.isArray(savedCart)) {
    cart = Object.fromEntries(
      Object.entries(savedCart)
        .filter(([id, quantity]) => products[id] && Number.isInteger(quantity) && quantity > 0)
        .map(([id, quantity]) => [id, quantity]),
    );
  }
} catch (error) {
  console.error("Keranjang tersimpan tidak dapat dibaca.", error);
}

function formatPrice(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function loadSiteContent() {
  try {
    const savedContent = JSON.parse(
      localStorage.getItem(siteContentStorageKey) || "null",
    );
    if (savedContent === null) return { ...defaultSiteContent };
    if (!savedContent || typeof savedContent !== "object" || Array.isArray(savedContent)) {
      throw new TypeError("Pengaturan konten website tidak valid.");
    }

    const content = {};
    Object.keys(defaultSiteContent).forEach((key) => {
      const value = savedContent[key];
      if (typeof value !== "string" || !value.trim()) {
        throw new TypeError(`Konten website "${key}" tidak valid.`);
      }
      content[key] = value;
    });
    const phoneDigits = content.whatsappNumber.replace(/\D/g, "");
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      throw new TypeError("Nomor WhatsApp pada pengaturan website tidak valid.");
    }
    return content;
  } catch (error) {
    console.error("Konten website tidak dapat dibaca.", error);
    return { ...defaultSiteContent };
  }
}

function setHeadingContent(heading, text) {
  const [highlight, ...remaining] = text.trim().split(/\s+/);
  const highlightElement = heading.querySelector("span");
  if (!highlightElement) {
    heading.textContent = text;
    return;
  }
  highlightElement.textContent = highlight;
  heading.replaceChildren(
    highlightElement,
    document.createTextNode(remaining.length ? ` ${remaining.join(" ")}` : ""),
  );
}

function applySiteContent(content) {
  const heroTitle = document.querySelector("#hero-title");
  const heroHighlight = heroTitle.querySelector("span");
  heroHighlight.textContent = content.heroHighlight;
  heroTitle.replaceChildren(
    document.createTextNode(`${content.heroTitle} `),
    heroHighlight,
    document.createTextNode(` ${content.heroSuffix}`),
  );
  document.querySelector("#hero-description").textContent =
    content.heroDescription;
  document.querySelector("#hero-button").textContent = content.heroButton;
  document.querySelector("#catalog-description").textContent =
    content.catalogDescription;
  setHeadingContent(
    document.querySelector("#about-heading"),
    content.aboutHeading,
  );
  document.querySelector("#about-subheading").textContent =
    content.aboutSubheading;
  document.querySelector("#about-paragraph-one").textContent =
    content.aboutParagraphOne;
  document.querySelector("#about-paragraph-two").textContent =
    content.aboutParagraphTwo;
  setHeadingContent(
    document.querySelector("#contact-heading"),
    content.contactHeading,
  );
  document.querySelector("#contact-description").textContent =
    content.contactDescription;
  const phoneDigits = content.whatsappNumber.replace(/\D/g, "");
  const whatsappLink = document.querySelector("#contact-whatsapp");
  whatsappLink.textContent = content.whatsappNumber;
  whatsappLink.href = `https://wa.me/${phoneDigits}`;
  document.querySelector("#contact-email").textContent = content.email;
  document.querySelector("#contact-address").textContent = content.address;
}

function createProductCard(product, productId, quantityInputId) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.dataset.productId = productId;

  const image = document.createElement("img");
  image.src = productImages[productId] || product.image || defaultProductImage;
  image.alt = `Gambar ${product.name}`;

  const info = document.createElement("div");
  info.className = "product-info";

  const name = document.createElement("h3");
  name.textContent = product.name;

  const description = document.createElement("p");
  description.textContent = product.description;

  const price = document.createElement("strong");
  price.textContent = `${formatPrice(product.price)} per ${product.unit}`;

  const controls = document.createElement("div");
  controls.className = "product-purchase-controls";

  const label = document.createElement("label");
  label.className = "product-quantity-label";
  label.htmlFor = quantityInputId;
  label.textContent = `Jumlah ${product.name} yang dibeli`;

  const quantity = document.createElement("input");
  quantity.className = "product-quantity";
  quantity.id = quantityInputId;
  quantity.type = "number";
  quantity.min = "1";
  quantity.step = "1";
  quantity.value = "1";
  quantity.inputMode = "numeric";
  quantity.required = true;

  const actions = document.createElement("div");
  actions.className = "product-actions";

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "add-to-cart";
  addButton.dataset.productId = productId;
  addButton.textContent = "Tambah ke Keranjang";

  const checkoutButton = document.createElement("button");
  checkoutButton.type = "button";
  checkoutButton.className = "checkout-now";
  checkoutButton.dataset.productId = productId;
  checkoutButton.setAttribute("aria-label", `Checkout langsung ${product.name}`);
  checkoutButton.textContent = "Checkout Langsung";

  actions.append(addButton, checkoutButton);
  controls.append(label, quantity, actions);
  info.append(name, description, price, controls);
  card.append(image, info);
  return card;
}

function renderCustomProducts() {
  if (!productList) return;

  productList.querySelectorAll(".custom-product-card").forEach((card) => {
    card.remove();
  });
  customProducts.forEach((product) => {
    const card = createProductCard(
      product,
      product.id,
      `quantity-${product.id}`,
    );
    card.classList.add("custom-product-card");
    productList.append(card);
  });
  productCards = [...productList.querySelectorAll(".product-card")];
}

function renderProductImages() {
  document.querySelectorAll("#product-list .product-card").forEach((card) => {
    const productId = card.dataset.productId;
    const product = products[productId];
    const image = card.querySelector("img");
    if (!product || !image) return;

    image.src = productImages[productId] || product.image || defaultProductImage;
    image.alt = `Gambar ${product.name}`;
  });
}

function saveCart() {
  try {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  } catch (error) {
    console.error("Keranjang tidak dapat disimpan di perangkat ini.", error);
  }
}

function showCartToast(message) {
  if (!cartToast) return;

  window.clearTimeout(cartToastTimer);
  cartToast.classList.remove("is-visible");
  cartToast.textContent = message;
  window.requestAnimationFrame(() => {
    cartToast.classList.add("is-visible");
  });
  cartToastTimer = window.setTimeout(() => {
    cartToast.classList.remove("is-visible");
  }, 2600);
}

function getProductQuantity(button) {
  const card = button.closest(".product-card");
  const input = card && card.querySelector(".product-quantity");
  if (!input || !input.reportValidity()) return null;

  const quantity = input.valueAsNumber;
  return Number.isInteger(quantity) && quantity > 0 ? quantity : null;
}

function updateCheckoutTotal() {
  const product = products[checkoutProductId];
  const quantity = checkoutQuantity.valueAsNumber;
  checkoutTotal.textContent =
    product && Number.isInteger(quantity) && quantity > 0
      ? formatPrice(product.price * quantity)
      : "—";
}

function openCheckout(productId, quantity) {
  const product = products[productId];
  if (!product || !checkoutDialog) return;

  checkoutProductId = productId;
  checkoutSaleRecorded = false;
  checkoutProductName.textContent = product.name;
  checkoutUnitPrice.textContent = `${formatPrice(product.price)} per ${product.unit}`;
  checkoutQuantity.value = quantity;
  checkoutStatus.textContent = "";
  updateCheckoutTotal();
  checkoutDialog.showModal();
}

function renderCart() {
  const entries = Object.entries(cart);
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce(
    (sum, [id, quantity]) => sum + products[id].price * quantity,
    0,
  );

  cartCount.textContent = itemCount;
  cartTotal.textContent = formatPrice(total);
  cartItems.replaceChildren();

  if (!entries.length) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "cart-empty";
    emptyMessage.textContent = "Keranjang Anda masih kosong.";
    cartItems.append(emptyMessage);
  }

  entries.forEach(([id, quantity]) => {
    const product = products[id];
    const item = document.createElement("div");
    item.className = "cart-item";

    const name = document.createElement("span");
    name.className = "cart-item-name";
    name.textContent = product.name;

    const itemTotal = document.createElement("span");
    itemTotal.textContent = formatPrice(product.price * quantity);

    const unitPrice = document.createElement("span");
    unitPrice.textContent = `${formatPrice(product.price)} per ${product.unit}`;

    const controls = document.createElement("div");
    controls.className = "cart-item-controls";

    const decreaseButton = document.createElement("button");
    decreaseButton.type = "button";
    decreaseButton.dataset.cartAction = "decrease";
    decreaseButton.dataset.productId = id;
    decreaseButton.setAttribute("aria-label", `Kurangi ${product.name}`);
    decreaseButton.textContent = "−";

    const quantityText = document.createElement("span");
    quantityText.textContent = quantity;

    const increaseButton = document.createElement("button");
    increaseButton.type = "button";
    increaseButton.dataset.cartAction = "increase";
    increaseButton.dataset.productId = id;
    increaseButton.setAttribute("aria-label", `Tambah ${product.name}`);
    increaseButton.textContent = "+";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.dataset.cartAction = "remove";
    removeButton.dataset.productId = id;
    removeButton.setAttribute("aria-label", `Hapus ${product.name}`);
    removeButton.textContent = "×";

    controls.append(
      decreaseButton,
      quantityText,
      increaseButton,
      removeButton,
    );
    item.append(name, itemTotal, unitPrice, controls);
    cartItems.append(item);
  });

  saveCart();
}

function renderCatalog() {
  cartCatalog.replaceChildren();

  Object.entries(products).forEach(([id, product]) => {
    cartCatalog.append(
      createProductCard(product, id, `cart-quantity-${id}`),
    );
  });
}

function setPanel(panel, button, isOpen) {
  panel.hidden = !isOpen;
  button.setAttribute("aria-expanded", String(isOpen));
}

if (navbarNav && hamburgermenu) {
  hamburgermenu.addEventListener("click", (event) => {
    event.preventDefault();
    setMenuOpen(!navbarNav.classList.contains("active"));
  });

  navbarNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener("click", (event) => {
    if (
      !hamburgermenu.contains(event.target) &&
      !navbarNav.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) setMenuOpen(false);
  });
}

if (searchButton && searchPanel && searchInput) {
  searchButton.addEventListener("click", () => {
    const shouldOpen = searchPanel.hidden;
    setPanel(searchPanel, searchButton, shouldOpen);
    setPanel(cartPanel, cartButton, false);
    if (shouldOpen) searchInput.focus();
  });

  document.querySelector("#close-search").addEventListener("click", () => {
    setPanel(searchPanel, searchButton, false);
  });

  searchPanel.addEventListener("submit", (event) => event.preventDefault());
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLocaleLowerCase("id");
    let visibleCount = 0;

    productCards.forEach((card) => {
      const matches = card.textContent.toLocaleLowerCase("id").includes(query);
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    noProducts.hidden = visibleCount > 0;
    searchStatus.textContent = query
      ? `${visibleCount} produk ditemukan.`
      : "Masukkan nama produk untuk mulai mencari.";
  });
}

if (cartButton && cartPanel) {
  cartButton.addEventListener("click", () => {
    const shouldOpen = cartPanel.hidden;
    setPanel(cartPanel, cartButton, shouldOpen);
    setPanel(searchPanel, searchButton, false);
  });

  document.querySelector("#close-cart").addEventListener("click", () => {
    setPanel(cartPanel, cartButton, false);
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".add-to-cart, .checkout-now");
    if (!button) return;

    const { productId } = button.dataset;
    const product = products[productId];
    if (!product) return;

    const quantity = getProductQuantity(button);
    if (quantity === null) return;

    if (button.classList.contains("checkout-now")) {
      openCheckout(productId, quantity);
      return;
    }

    cart[productId] = (cart[productId] || 0) + quantity;
    renderCart();
    const message = `${quantity} bungkus ${product.name} berhasil ditambahkan ke keranjang.`;
    cartStatus.textContent = message;
    showCartToast(message);
  });

  cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-cart-action]");
    if (!button) return;

    const { productId } = button.dataset;
    if (button.dataset.cartAction === "increase") {
      cart[productId] += 1;
    } else if (button.dataset.cartAction === "decrease") {
      cart[productId] -= 1;
      if (cart[productId] <= 0) delete cart[productId];
    } else {
      delete cart[productId];
    }

    renderCart();
  });

}

if (checkoutDialog && checkoutForm && checkoutQuantity) {
  checkoutQuantity.addEventListener("input", () => {
    updateCheckoutTotal();
    checkoutStatus.textContent = "";
  });

  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const product = products[checkoutProductId];
    if (!product || !checkoutQuantity.reportValidity()) return;
    if (checkoutSaleRecorded) {
      checkoutStatus.textContent =
        "Checkout ini sudah dikonfirmasi dan dicatat sebagai penjualan.";
      return;
    }

    const quantity = checkoutQuantity.valueAsNumber;
    if (!Number.isInteger(quantity) || quantity < 1) return;

    const sale = {
      id: `sale-${Date.now()}-${quantity}`,
      productId: checkoutProductId,
      productName: product.name,
      quantity,
      unit: product.unit,
      unitPrice: product.price,
      total: product.price * quantity,
      createdAt: new Date().toISOString(),
    };
    try {
      const savedSales = JSON.parse(localStorage.getItem(salesStorageKey) || "[]");
      const sales = Array.isArray(savedSales) ? savedSales : [];
      sales.push(sale);
      localStorage.setItem(salesStorageKey, JSON.stringify(sales));
    } catch (error) {
      console.error("Penjualan tidak dapat disimpan.", error);
      checkoutStatus.textContent =
        "Ringkasan checkout dibuat, tetapi penjualan gagal disimpan.";
      return;
    }
    checkoutSaleRecorded = true;

    checkoutStatus.textContent =
      `Ringkasan checkout siap: ${quantity} bungkus ${product.name} — ` +
      `${formatPrice(product.price * quantity)}. Pesanan belum dikirim dan pembayaran belum diproses.`;
  });

  document.querySelector("#close-checkout").addEventListener("click", () => {
    checkoutDialog.close();
  });
}

applySiteContent(loadSiteContent());
renderCustomProducts();
renderCatalog();
renderProductImages();
renderCart();

window.addEventListener("storage", (event) => {
  if (event.key === customProductsStorageKey) {
    applyCustomProducts(loadCustomProducts());
    renderCustomProducts();
    renderCatalog();
    renderProductImages();
    renderCart();
  } else if (event.key === productImagesStorageKey) {
    productImages = loadProductImages();
    renderCatalog();
    renderProductImages();
  } else if (event.key === siteContentStorageKey) {
    applySiteContent(loadSiteContent());
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuOpen(false);
    if (searchPanel) setPanel(searchPanel, searchButton, false);
    if (cartPanel) setPanel(cartPanel, cartButton, false);
  }
});
