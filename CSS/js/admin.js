const customProductsStorageKey = "tani-makmur-custom-products";
const productImagesStorageKey = "tani-makmur-product-images";
const salesStorageKey = "tani-makmur-sales";
const siteContentStorageKey = "tani-makmur-mobile-site-content";
const defaultProductImage = "img/tentang-kami.jpg.jpg";
const maximumImageFileSize = 8 * 1024 * 1024;
const maximumImageDimension = 1000;

const defaultProducts = [
  { id: "bibit-cabai", name: "Bibit Cabai", price: 15000, unit: "bungkus", description: "Bibit cabai pilihan untuk ditanam di kebun maupun pot." },
  { id: "bibit-sawi", name: "Bibit Sawi", price: 25000, unit: "bungkus", description: "Bibit sawi berkualitas yang cocok untuk kebun rumah." },
  { id: "bibit-tomat", name: "Bibit Tomat", price: 20000, unit: "bungkus", description: "Bibit tomat pilihan untuk ditanam di rumah atau lahan pertanian." },
  { id: "bibit-terong", name: "Bibit Terong", price: 35000, unit: "bungkus", description: "Bibit terong berkualitas untuk kebun rumah maupun lahan pertanian." },
];
const defaultProductIds = new Set(defaultProducts.map((product) => product.id));

const productForm = document.querySelector("#product-form");
const productName = document.querySelector("#product-name");
const productPrice = document.querySelector("#product-price");
const productUnit = document.querySelector("#product-unit");
const productDescription = document.querySelector("#product-description");
const productImageInput = document.querySelector("#product-image");
const newProductImagePreview = document.querySelector("#new-product-image-preview");
const productList = document.querySelector("#custom-product-list");
const adminStatus = document.querySelector("#admin-status");
const productSubmitButton = document.querySelector("#product-form .admin-submit");
const salesTableBody = document.querySelector("#sales-table-body");
const salesTotalRevenue = document.querySelector("#sales-total-revenue");
const salesTotalOrders = document.querySelector("#sales-total-orders");
const salesTotalProducts = document.querySelector("#sales-total-products");
const exportSalesButton = document.querySelector("#export-sales");
const printSalesButton = document.querySelector("#print-sales");
const siteContentForm = document.querySelector("#site-content-form");
const siteContentStatus = document.querySelector("#site-content-status");
const resetSiteContentButton = document.querySelector("#reset-site-content");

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

let newProductPreviewUrl = null;
let productImages = {};
let editingProductId = null;

function isValidProductImage(image) {
  return (
    typeof image === "string" &&
    /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(image)
  );
}

function isValidProduct(product) {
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

function readProducts() {
  const savedProducts = JSON.parse(
    localStorage.getItem(customProductsStorageKey) || "[]",
  );
  if (!Array.isArray(savedProducts)) {
    throw new TypeError("Data produk harus berupa daftar.");
  }

  const validProducts = savedProducts.filter(isValidProduct);
  if (validProducts.length !== savedProducts.length) {
    console.error("Sebagian produk tersimpan tidak valid dan diabaikan.");
  }
  return validProducts;
}

function readProductImages() {
  const savedImages = JSON.parse(
    localStorage.getItem(productImagesStorageKey) || "{}",
  );
  if (!savedImages || typeof savedImages !== "object" || Array.isArray(savedImages)) {
    throw new TypeError("Data gambar produk harus berupa daftar.");
  }

  const validImages = Object.fromEntries(
    Object.entries(savedImages).filter(
      ([id, image]) => defaultProductIds.has(id) && isValidProductImage(image),
    ),
  );
  if (Object.keys(validImages).length !== Object.keys(savedImages).length) {
    console.error("Sebagian gambar tersimpan tidak valid dan diabaikan.");
  }
  return validImages;
}

function formatPrice(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function setStatus(message, isError) {
  adminStatus.textContent = message;
  adminStatus.classList.toggle("is-error", isError);
}

function setSiteContentStatus(message, isError) {
  siteContentStatus.textContent = message;
  siteContentStatus.classList.toggle("is-error", isError);
}

function readSiteContent() {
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
  return content;
}

function fillSiteContentForm() {
  try {
    const content = readSiteContent();
    Object.entries(content).forEach(([key, value]) => {
      siteContentForm.elements.namedItem(key).value = value;
    });
  } catch (error) {
    console.error("Pengaturan konten website tidak dapat dibaca.", error);
    setSiteContentStatus(
      "Pengaturan situs tidak dapat dibaca. Periksa penyimpanan browser.",
      true,
    );
  }
}

siteContentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!siteContentForm.reportValidity()) return;

  const content = {};
  Object.keys(defaultSiteContent).forEach((key) => {
    content[key] = siteContentForm.elements.namedItem(key).value.trim();
  });
  const whatsappDigits = content.whatsappNumber.replace(/\D/g, "");
  if (whatsappDigits.length < 8 || whatsappDigits.length > 15) {
    setSiteContentStatus(
      "Nomor WhatsApp harus berisi 8 sampai 15 digit, termasuk kode negara.",
      true,
    );
    return;
  }

  try {
    localStorage.setItem(siteContentStorageKey, JSON.stringify(content));
    setSiteContentStatus(
      "Konten berhasil disimpan. Halaman mobile pada origin yang sama akan diperbarui.",
      false,
    );
  } catch (error) {
    console.error("Konten website tidak dapat disimpan.", error);
    setSiteContentStatus(
      "Konten gagal disimpan di penyimpanan browser.",
      true,
    );
  }
});

resetSiteContentButton.addEventListener("click", () => {
  if (!window.confirm("Pulihkan seluruh konten situs ke teks awal?")) return;
  try {
    localStorage.removeItem(siteContentStorageKey);
    fillSiteContentForm();
    setSiteContentStatus("Konten situs berhasil dipulihkan.", false);
  } catch (error) {
    console.error("Konten situs tidak dapat dipulihkan.", error);
    setSiteContentStatus("Konten situs gagal dipulihkan.", true);
  }
});

function resetProductForm() {
  editingProductId = null;
  productSubmitButton.textContent = "Tambah Produk";
  productForm.reset();
  productUnit.value = "bungkus";
  clearNewImagePreview();
}

function readSales() {
  const savedSales = JSON.parse(localStorage.getItem(salesStorageKey) || "[]");
  if (!Array.isArray(savedSales)) {
    throw new TypeError("Data penjualan harus berupa daftar.");
  }

  return savedSales.filter(
    (sale) =>
      sale &&
      typeof sale.id === "string" &&
      typeof sale.productName === "string" &&
      typeof sale.unit === "string" &&
      Number.isSafeInteger(sale.quantity) &&
      sale.quantity > 0 &&
      Number.isSafeInteger(sale.unitPrice) &&
      sale.unitPrice > 0 &&
      Number.isSafeInteger(sale.total) &&
      sale.total > 0 &&
      typeof sale.createdAt === "string",
  );
}

function formatSaleDate(createdAt) {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function renderSales() {
  let sales = [];
  try {
    sales = readSales();
  } catch (error) {
    console.error("Data penjualan tidak dapat dibaca.", error);
  }

  const revenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const productCount = sales.reduce((sum, sale) => sum + sale.quantity, 0);
  salesTotalRevenue.textContent = formatPrice(revenue);
  salesTotalOrders.textContent = String(sales.length);
  salesTotalProducts.textContent = String(productCount);
  salesTableBody.replaceChildren();

  if (!sales.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.className = "admin-sales-empty";
    cell.colSpan = 5;
    cell.textContent = "Belum ada transaksi penjualan.";
    row.append(cell);
    salesTableBody.append(row);
    return;
  }

  [...sales].reverse().forEach((sale) => {
    const row = document.createElement("tr");
    const date = document.createElement("td");
    const name = document.createElement("td");
    const quantity = document.createElement("td");
    const unitPrice = document.createElement("td");
    const total = document.createElement("td");

    date.textContent = formatSaleDate(sale.createdAt);
    name.textContent = sale.productName;
    quantity.textContent = `${sale.quantity} ${sale.unit}`;
    unitPrice.textContent = formatPrice(sale.unitPrice);
    total.textContent = formatPrice(sale.total);
    row.append(date, name, quantity, unitPrice, total);
    salesTableBody.append(row);
  });
}

function escapeCsv(value) {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

printSalesButton.addEventListener("click", () => {
  window.print();
});

exportSalesButton.addEventListener("click", () => {
  try {
    const sales = readSales();
    if (!sales.length) {
      setStatus("Belum ada data penjualan untuk diekspor.", true);
      return;
    }

    const header = ["Tanggal", "Produk", "Jumlah", "Satuan", "Harga Satuan", "Total"];
    const rows = sales.map((sale) => [
      formatSaleDate(sale.createdAt),
      sale.productName,
      sale.quantity,
      sale.unit,
      sale.unitPrice,
      sale.total,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "laporan-penjualan-tani-makmur.csv";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus("Laporan penjualan berhasil diekspor.", false);
  } catch (error) {
    console.error("Laporan penjualan tidak dapat diekspor.", error);
    setStatus("Laporan penjualan tidak dapat diekspor.", true);
  }
});

function renderProducts(products) {
  productList.replaceChildren();
  const allProducts = [
    ...defaultProducts.map((product) => ({ ...product, isBuiltIn: true })),
    ...products.map((product) => ({ ...product, isBuiltIn: false })),
  ];

  allProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "admin-product";

    const image = document.createElement("img");
    image.className = "admin-product-image";
    image.src =
      product.image || productImages[product.id] || defaultProductImage;
    image.alt = `Gambar ${product.name}`;

    const info = document.createElement("div");
    info.className = "admin-product-info";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const kind = document.createElement("p");
    kind.className = "admin-product-kind";
    kind.textContent = product.isBuiltIn ? "Produk bawaan" : "Produk tambahan";

    const description = document.createElement("p");
    description.textContent = product.description;

    const price = document.createElement("p");
    price.className = "admin-product-price";
    price.textContent = `${formatPrice(product.price)} per ${product.unit}`;

    const editor = document.createElement("div");
    editor.className = "admin-image-editor";

    const label = document.createElement("label");
    const inputId = `product-image-${product.id}`;
    label.htmlFor = inputId;
    label.textContent = "Ganti gambar";

    const input = document.createElement("input");
    input.id = inputId;
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp";
    input.dataset.productImageId = product.id;
    input.setAttribute("aria-label", `Ganti gambar ${product.name}`);

    editor.append(label, input);
    info.append(name, kind, description, price, editor);

    if (!product.isBuiltIn) {
      const actions = document.createElement("div");
      actions.className = "admin-product-actions";

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "admin-product-edit";
      editButton.dataset.editProductId = product.id;
      editButton.textContent = "Edit";

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "admin-product-delete";
      deleteButton.dataset.deleteProductId = product.id;
      deleteButton.textContent = "Hapus";

      actions.append(editButton, deleteButton);
      info.append(actions);
    }
    card.append(image, info);
    productList.append(card);
  });
}

function refreshProducts() {
  try {
    const products = readProducts();
    productImages = readProductImages();
    renderProducts(products);
  } catch (error) {
    console.error("Daftar produk atau gambar tidak dapat dibaca.", error);
    setStatus("Data katalog tidak dapat dibaca. Periksa penyimpanan browser.", true);
  }
}

function validateImageFile(file) {
  const supportedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!supportedTypes.includes(file.type)) {
    throw new TypeError("Pilih gambar JPG, PNG, atau WebP.");
  }
  if (!file.size || file.size > maximumImageFileSize) {
    throw new RangeError("Ukuran gambar harus lebih dari 0 dan maksimal 8 MB.");
  }
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File gambar tidak dapat dibaca."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Isi file gambar tidak valid."));
        return;
      }

      const sourceImage = new Image();
      sourceImage.onerror = () => reject(new Error("Gambar tidak dapat dibuka."));
      sourceImage.onload = () => {
        const largestSide = Math.max(
          sourceImage.naturalWidth,
          sourceImage.naturalHeight,
        );
        if (!largestSide) {
          reject(new Error("Ukuran gambar tidak valid."));
          return;
        }

        const scale = Math.min(1, maximumImageDimension / largestSide);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(sourceImage.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(sourceImage.naturalHeight * scale));

        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Browser tidak dapat memproses gambar."));
          return;
        }

        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(sourceImage, 0, 0, canvas.width, canvas.height);
        try {
          resolve(canvas.toDataURL("image/jpeg", 0.8));
        } catch (error) {
          reject(error);
        }
      };
      sourceImage.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function clearNewImagePreview() {
  if (newProductPreviewUrl) {
    URL.revokeObjectURL(newProductPreviewUrl);
    newProductPreviewUrl = null;
  }
  newProductImagePreview.removeAttribute("src");
  newProductImagePreview.hidden = true;
}

productImageInput.addEventListener("change", () => {
  clearNewImagePreview();
  const file = productImageInput.files[0];
  if (!file) return;

  try {
    validateImageFile(file);
    newProductPreviewUrl = URL.createObjectURL(file);
    newProductImagePreview.src = newProductPreviewUrl;
    newProductImagePreview.hidden = false;
    setStatus("Pratinjau gambar siap. Gambar disimpan saat produk ditambahkan.", false);
  } catch (error) {
    productImageInput.value = "";
    setStatus(error.message, true);
  }
});

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!productForm.reportValidity()) return;

  const name = productName.value.trim();
  const price = productPrice.valueAsNumber;
  const unit = productUnit.value.trim();
  const description = productDescription.value.trim();

  if (
    !name ||
    !Number.isSafeInteger(price) ||
    price <= 0 ||
    !unit ||
    !description
  ) {
    setStatus("Lengkapi nama, harga, satuan, dan deskripsi dengan benar.", true);
    return;
  }

  let products;
  let image;
  try {
    products = readProducts();
    if (productImageInput.files[0]) {
      validateImageFile(productImageInput.files[0]);
      setStatus("Memproses gambar produk...", false);
      image = await compressImage(productImageInput.files[0]);
    }
  } catch (error) {
    console.error("Produk atau gambar baru tidak dapat diproses.", error);
    setStatus(error.message || "Produk tidak dapat diproses.", true);
    return;
  }

  if (editingProductId) {
    const productIndex = products.findIndex(
      (product) => product.id === editingProductId,
    );
    if (productIndex === -1) {
      setStatus("Produk tidak ditemukan. Muat ulang halaman admin.", true);
      return;
    }

    const updatedProduct = {
      ...products[productIndex],
      name,
      price,
      unit,
      description,
    };
    if (image) updatedProduct.image = image;
    products[productIndex] = updatedProduct;
  } else {
    let suffix = 1;
    let id = `custom-${Date.now()}`;
    while (products.some((product) => product.id === id)) {
      id = `custom-${Date.now()}-${suffix}`;
      suffix += 1;
    }

    const newProduct = { id, name, price, unit, description };
    if (image) newProduct.image = image;
    products.push(newProduct);
  }

  try {
    localStorage.setItem(customProductsStorageKey, JSON.stringify(products));
  } catch (error) {
    console.error("Perubahan produk tidak dapat disimpan.", error);
    setStatus("Perubahan produk gagal disimpan di penyimpanan browser.", true);
    return;
  }

  renderProducts(products);
  const editedName = editingProductId ? name : null;
  resetProductForm();
  setStatus(
    editedName
      ? `${editedName} berhasil diperbarui di katalog lokal.`
      : `${name} berhasil ditambahkan ke katalog lokal.`,
    false,
  );
});

productList.addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit-product-id]");
  const deleteButton = event.target.closest("[data-delete-product-id]");

  if (editButton) {
    const productId = editButton.dataset.editProductId;
    const products = readProducts();
    const product = products.find((item) => item.id === productId);
    if (!product) {
      setStatus("Produk tidak ditemukan.", true);
      return;
    }

    editingProductId = productId;
    productName.value = product.name;
    productPrice.value = String(product.price);
    productUnit.value = product.unit;
    productDescription.value = product.description;
    productSubmitButton.textContent = "Simpan Perubahan";
    clearNewImagePreview();
    productName.focus();
    setStatus(`Mengedit ${product.name}.`, false);
    return;
  }

  if (deleteButton) {
    const productId = deleteButton.dataset.deleteProductId;
    const products = readProducts();
    const product = products.find((item) => item.id === productId);
    if (!product) {
      setStatus("Produk tidak ditemukan.", true);
      return;
    }
    if (!window.confirm(`Hapus produk "${product.name}" dari katalog?`)) return;

    const remainingProducts = products.filter((item) => item.id !== productId);
    try {
      localStorage.setItem(
        customProductsStorageKey,
        JSON.stringify(remainingProducts),
      );
      if (editingProductId === productId) resetProductForm();
      renderProducts(remainingProducts);
      setStatus(`${product.name} berhasil dihapus dari katalog lokal.`, false);
    } catch (error) {
      console.error("Produk tidak dapat dihapus.", error);
      setStatus("Produk gagal dihapus dari penyimpanan browser.", true);
    }
  }
});

productList.addEventListener("change", async (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.matches("[data-product-image-id]")) {
    return;
  }

  const file = input.files[0];
  if (!file) return;

  const productId = input.dataset.productImageId;
  try {
    validateImageFile(file);
    setStatus("Memproses gambar produk...", false);
    const image = await compressImage(file);

    if (defaultProductIds.has(productId)) {
      productImages = readProductImages();
      productImages[productId] = image;
      localStorage.setItem(
        productImagesStorageKey,
        JSON.stringify(productImages),
      );
    } else {
      const products = readProducts();
      const productIndex = products.findIndex(
        (product) => product.id === productId,
      );
      if (productIndex === -1) {
        throw new Error("Produk tidak ditemukan. Muat ulang halaman admin.");
      }
      products[productIndex] = { ...products[productIndex], image };
      localStorage.setItem(customProductsStorageKey, JSON.stringify(products));
    }

    refreshProducts();
    setStatus("Gambar produk berhasil diperbarui.", false);
  } catch (error) {
    console.error("Gambar produk tidak dapat disimpan.", error);
    setStatus(error.message || "Gambar produk gagal disimpan.", true);
  } finally {
    input.value = "";
  }
});

window.addEventListener("storage", (event) => {
  if (
    event.key === customProductsStorageKey ||
    event.key === productImagesStorageKey
  ) {
    refreshProducts();
  } else if (event.key === salesStorageKey) {
    renderSales();
  } else if (event.key === siteContentStorageKey) {
    fillSiteContentForm();
  }
});

refreshProducts();
renderSales();
fillSiteContentForm();
