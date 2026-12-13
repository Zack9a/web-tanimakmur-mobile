const client = window.taniMakmurSupabase;
const loginPanel = document.querySelector("#admin-login");
const loginForm = document.querySelector("#admin-login-form");
const loginStatus = document.querySelector("#admin-login-status");
const adminApp = document.querySelector("#admin-app");
const logoutButton = document.querySelector("#admin-logout");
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
const siteContentForm = document.querySelector("#site-content-form");
const siteContentStatus = document.querySelector("#site-content-status");
const resetSiteContentButton = document.querySelector("#reset-site-content");
const salesTableBody = document.querySelector("#sales-table-body");
const salesTotalRevenue = document.querySelector("#sales-total-revenue");
const salesTotalOrders = document.querySelector("#sales-total-orders");
const salesTotalProducts = document.querySelector("#sales-total-products");
const exportSalesButton = document.querySelector("#export-sales");
const printSalesButton = document.querySelector("#print-sales");

const defaultProducts = [
  { id: "bibit-cabai", name: "Bibit Cabai", price: 15000, unit: "bungkus", description: "Bibit cabai pilihan untuk ditanam di kebun maupun pot." },
  { id: "bibit-sawi", name: "Bibit Sawi", price: 25000, unit: "bungkus", description: "Bibit sawi berkualitas yang cocok untuk kebun rumah." },
  { id: "bibit-tomat", name: "Bibit Tomat", price: 20000, unit: "bungkus", description: "Bibit tomat pilihan untuk ditanam di rumah atau lahan pertanian." },
  { id: "bibit-terong", name: "Bibit Terong", price: 35000, unit: "bungkus", description: "Bibit terong berkualitas untuk kebun rumah maupun lahan pertanian." },
];
const defaultProductIds = new Set(defaultProducts.map((product) => product.id));
const defaultProductImage = "img/tentang-kami.jpg.jpg";
const maximumImageFileSize = 8 * 1024 * 1024;
const maximumImageDimension = 1000;
const salesStorageKey = "tani-makmur-sales";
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
let productImages = {};
let newProductPreviewUrl = null;
let editingProductId = null;

function setStatus(element, message, isError) {
  element.textContent = message;
  element.classList.toggle("is-error", isError);
}

function formatPrice(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getErrorMessage(error) {
  return error && typeof error.message === "string"
    ? error.message
    : "Terjadi kesalahan saat menghubungkan ke Supabase.";
}

function renderSales() {
  let sales = [];
  try {
    const savedSales = JSON.parse(
      localStorage.getItem(salesStorageKey) || "[]",
    );
    if (!Array.isArray(savedSales)) throw new TypeError("Data penjualan tidak valid.");
    sales = savedSales.filter(
      (sale) =>
        sale &&
        typeof sale.productName === "string" &&
        Number.isSafeInteger(sale.quantity) &&
        sale.quantity > 0 &&
        Number.isSafeInteger(sale.unitPrice) &&
        sale.unitPrice > 0 &&
        typeof sale.createdAt === "string",
    );
  } catch (error) {
    console.error("Laporan penjualan lokal tidak dapat dibaca.", error);
    setStatus(adminStatus, "Laporan lokal tidak dapat dibaca.", true);
  }

  salesTotalRevenue.textContent = formatPrice(
    sales.reduce((sum, sale) => sum + sale.quantity * sale.unitPrice, 0),
  );
  salesTotalOrders.textContent = String(sales.length);
  salesTotalProducts.textContent = String(
    sales.reduce((sum, sale) => sum + sale.quantity, 0),
  );
  salesTableBody.replaceChildren();

  if (!sales.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.className = "admin-sales-empty";
    cell.colSpan = 5;
    cell.textContent = "Belum ada transaksi pada browser ini.";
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
    const parsedDate = new Date(sale.createdAt);

    date.textContent = Number.isNaN(parsedDate.getTime())
      ? "-"
      : new Intl.DateTimeFormat("id-ID", {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(parsedDate);
    name.textContent = sale.productName;
    quantity.textContent = `${sale.quantity} ${sale.unit || ""}`.trim();
    unitPrice.textContent = formatPrice(sale.unitPrice);
    total.textContent = formatPrice(sale.quantity * sale.unitPrice);
    row.append(date, name, quantity, unitPrice, total);
    salesTableBody.append(row);
  });
}

function escapeCsv(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function renderProducts() {
  productList.replaceChildren();
  const allProducts = [
    ...defaultProducts.map((product) => ({ ...product, isBuiltIn: true })),
    ...customProducts.map((product) => ({ ...product, isBuiltIn: false })),
  ];

  allProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "admin-product";

    const image = document.createElement("img");
    image.className = "admin-product-image";
    image.src =
      product.image_url ||
      productImages[product.id] ||
      product.image ||
      defaultProductImage;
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

function fillSiteContentForm(content) {
  Object.entries(defaultSiteContent).forEach(([key, defaultValue]) => {
    const value = content && content[key];
    siteContentForm.elements.namedItem(key).value =
      typeof value === "string" && value.trim() ? value : defaultValue;
  });
}

async function loadAdminData() {
  const [productsResult, imagesResult, contentResult] = await Promise.all([
    client.from("custom_products").select("*").order("created_at"),
    client.from("product_images").select("product_id,image_url"),
    client.from("site_content").select("content").eq("id", "main").maybeSingle(),
  ]);
  const failedResult = [productsResult, imagesResult, contentResult].find(
    (result) => result.error,
  );
  if (failedResult) throw failedResult.error;

  customProducts = productsResult.data.map((row) => ({
    id: row.id,
    name: row.name,
    price: Number(row.price),
    unit: row.unit,
    description: row.description,
    image_url: row.image_url,
  }));
  productImages = Object.fromEntries(
    imagesResult.data.map((row) => [row.product_id, row.image_url]),
  );
  renderProducts();
  fillSiteContentForm(contentResult.data ? contentResult.data.content : null);
}

function validateImageFile(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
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

async function uploadProductImage(productId, imageDataUrl) {
  const base64 = imageDataUrl.split(",")[1];
  if (!base64) throw new TypeError("Data gambar tidak valid.");
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const file = new Blob([bytes], { type: "image/jpeg" });
  const path = `${productId}/${Date.now()}-${Math.floor(Math.random() * 1e6)}.jpg`;
  const storage = client.storage.from("product-images");
  const { data, error } = await storage.upload(path, file, {
    contentType: "image/jpeg",
    upsert: false,
  });
  if (error) throw error;

  const { data: publicUrl } = storage.getPublicUrl(data.path);
  return publicUrl.publicUrl;
}

function resetProductForm() {
  editingProductId = null;
  productSubmitButton.textContent = "Tambah Produk";
  productForm.reset();
  productUnit.value = "bungkus";
  clearNewImagePreview();
}

function clearNewImagePreview() {
  if (newProductPreviewUrl) {
    URL.revokeObjectURL(newProductPreviewUrl);
    newProductPreviewUrl = null;
  }
  newProductImagePreview.removeAttribute("src");
  newProductImagePreview.hidden = true;
}

function showAdmin(session) {
  loginPanel.hidden = Boolean(session);
  adminApp.hidden = !session;
  logoutButton.hidden = !session;
}

async function verifyAdminSession(session) {
  if (!session) {
    showAdmin(false);
    return;
  }

  const { data, error } = await client.rpc("is_admin");
  if (error) throw error;
  if (data !== true) {
    await client.auth.signOut();
    loginForm.reset();
    showAdmin(false);
    setStatus(loginStatus, "Akun ini tidak diizinkan mengelola situs.", true);
    return;
  }

  showAdmin(true);
  setStatus(loginStatus, "", false);
  try {
    await loadAdminData();
    renderSales();
    setStatus(adminStatus, "", false);
  } catch (error) {
    console.error("Data admin online gagal dimuat.", error);
    setStatus(adminStatus, `Data online gagal dimuat: ${getErrorMessage(error)}`, true);
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!client) return;

  const email = loginForm.elements.namedItem("email").value.trim();
  const password = loginForm.elements.namedItem("password").value;
  setStatus(loginStatus, "Memeriksa akun...", false);
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    await verifyAdminSession(data.session);
  } catch (error) {
    console.error("Login admin gagal.", error);
    setStatus(loginStatus, `Login gagal: ${getErrorMessage(error)}`, true);
  }
});

logoutButton.addEventListener("click", async () => {
  try {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    loginForm.reset();
    showAdmin(false);
    setStatus(loginStatus, "Anda sudah keluar.", false);
  } catch (error) {
    console.error("Logout admin gagal.", error);
    setStatus(adminStatus, `Logout gagal: ${getErrorMessage(error)}`, true);
  }
});

if (!client) {
  loginForm.querySelector("button[type='submit']").disabled = true;
  setStatus(
    loginStatus,
    window.taniMakmurSupabaseError ||
      "Supabase belum dikonfigurasi. Buat proyek lalu isi URL dan publishable key.",
    true,
  );
} else {
  client.auth
    .getSession()
    .then(({ data, error }) => {
      if (error) throw error;
      return verifyAdminSession(data.session);
    })
    .catch((error) => {
      console.error("Sesi admin tidak dapat diperiksa.", error);
      showAdmin(false);
      setStatus(loginStatus, `Sesi gagal diperiksa: ${getErrorMessage(error)}`, true);
    });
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
    setStatus(adminStatus, "Pratinjau siap. Gambar diunggah saat disimpan.", false);
  } catch (error) {
    productImageInput.value = "";
    setStatus(adminStatus, error.message, true);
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
    setStatus(adminStatus, "Lengkapi nama, harga, satuan, dan deskripsi.", true);
    return;
  }

  productSubmitButton.disabled = true;
  try {
    const wasEditing = Boolean(editingProductId);
    let id = editingProductId;
    if (!id) {
      id = `custom-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
    }
    const payload = { name, price, unit, description };
    if (productImageInput.files[0]) {
      validateImageFile(productImageInput.files[0]);
      setStatus(adminStatus, "Memproses dan mengunggah gambar...", false);
      const imageData = await compressImage(productImageInput.files[0]);
      payload.image_url = await uploadProductImage(id, imageData);
    }

    const request = editingProductId
      ? client.from("custom_products").update(payload).eq("id", id)
      : client.from("custom_products").insert({ id, ...payload });
    const { error } = await request;
    if (error) throw error;

    await loadAdminData();
    resetProductForm();
    setStatus(
      adminStatus,
      wasEditing
        ? `${name} berhasil diperbarui online.`
        : `${name} berhasil ditambahkan online.`,
      false,
    );
  } catch (error) {
    console.error("Produk online gagal disimpan.", error);
    setStatus(adminStatus, `Produk gagal disimpan: ${getErrorMessage(error)}`, true);
  } finally {
    productSubmitButton.disabled = false;
  }
});

productList.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit-product-id]");
  const deleteButton = event.target.closest("[data-delete-product-id]");

  if (editButton) {
    const product = customProducts.find(
      (item) => item.id === editButton.dataset.editProductId,
    );
    if (!product) {
      setStatus(adminStatus, "Produk tidak ditemukan. Muat ulang halaman.", true);
      return;
    }

    editingProductId = product.id;
    productName.value = product.name;
    productPrice.value = String(product.price);
    productUnit.value = product.unit;
    productDescription.value = product.description;
    productSubmitButton.textContent = "Simpan Perubahan";
    clearNewImagePreview();
    productName.focus();
    setStatus(adminStatus, `Mengedit ${product.name}.`, false);
    return;
  }

  if (!deleteButton) return;
  const product = customProducts.find(
    (item) => item.id === deleteButton.dataset.deleteProductId,
  );
  if (!product) {
    setStatus(adminStatus, "Produk tidak ditemukan.", true);
    return;
  }
  if (!window.confirm(`Hapus produk "${product.name}" dari katalog online?`)) {
    return;
  }

  try {
    const { error } = await client
      .from("custom_products")
      .delete()
      .eq("id", product.id);
    if (error) throw error;
    if (editingProductId === product.id) resetProductForm();
    await loadAdminData();
    setStatus(adminStatus, `${product.name} berhasil dihapus online.`, false);
  } catch (error) {
    console.error("Produk online gagal dihapus.", error);
    setStatus(adminStatus, `Produk gagal dihapus: ${getErrorMessage(error)}`, true);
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
    setStatus(adminStatus, "Memproses dan mengunggah gambar...", false);
    const imageData = await compressImage(file);
    const imageUrl = await uploadProductImage(productId, imageData);
    const request = defaultProductIds.has(productId)
      ? client
          .from("product_images")
          .upsert(
            { product_id: productId, image_url: imageUrl },
            { onConflict: "product_id" },
          )
      : client
          .from("custom_products")
          .update({ image_url: imageUrl })
          .eq("id", productId);
    const { error } = await request;
    if (error) throw error;
    await loadAdminData();
    setStatus(adminStatus, "Gambar produk berhasil diperbarui online.", false);
  } catch (error) {
    console.error("Gambar produk online gagal disimpan.", error);
    setStatus(adminStatus, `Gambar gagal disimpan: ${getErrorMessage(error)}`, true);
  } finally {
    input.value = "";
  }
});

siteContentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!siteContentForm.reportValidity()) return;

  const content = {};
  Object.keys(defaultSiteContent).forEach((key) => {
    content[key] = siteContentForm.elements.namedItem(key).value.trim();
  });
  const whatsappDigits = content.whatsappNumber.replace(/\D/g, "");
  if (whatsappDigits.length < 8 || whatsappDigits.length > 15) {
    setStatus(
      siteContentStatus,
      "Nomor WhatsApp harus berisi 8 sampai 15 digit.",
      true,
    );
    return;
  }

  try {
    const { error } = await client
      .from("site_content")
      .upsert({ id: "main", content }, { onConflict: "id" });
    if (error) throw error;
    setStatus(siteContentStatus, "Konten berhasil disimpan online.", false);
  } catch (error) {
    console.error("Konten situs online gagal disimpan.", error);
    setStatus(
      siteContentStatus,
      `Konten gagal disimpan: ${getErrorMessage(error)}`,
      true,
    );
  }
});

resetSiteContentButton.addEventListener("click", async () => {
  if (!window.confirm("Pulihkan seluruh konten situs ke teks awal?")) return;
  try {
    const { error } = await client
      .from("site_content")
      .upsert(
        { id: "main", content: defaultSiteContent },
        { onConflict: "id" },
      );
    if (error) throw error;
    fillSiteContentForm(defaultSiteContent);
    setStatus(siteContentStatus, "Konten awal berhasil dipulihkan online.", false);
  } catch (error) {
    console.error("Konten awal online gagal dipulihkan.", error);
    setStatus(
      siteContentStatus,
      `Konten gagal dipulihkan: ${getErrorMessage(error)}`,
      true,
    );
  }
});

printSalesButton.addEventListener("click", () => window.print());
exportSalesButton.addEventListener("click", () => {
  try {
    const savedSales = JSON.parse(
      localStorage.getItem(salesStorageKey) || "[]",
    );
    if (!Array.isArray(savedSales) || !savedSales.length) {
      setStatus(adminStatus, "Belum ada laporan lokal untuk diekspor.", true);
      return;
    }

    const header = ["Tanggal", "Produk", "Jumlah", "Satuan", "Harga Satuan", "Total"];
    const rows = savedSales.map((sale) => [
      sale.createdAt,
      sale.productName,
      sale.quantity,
      sale.unit,
      sale.unitPrice,
      sale.quantity * sale.unitPrice,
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
    setStatus(adminStatus, "Laporan lokal berhasil diekspor.", false);
  } catch (error) {
    console.error("Laporan lokal gagal diekspor.", error);
    setStatus(adminStatus, "Laporan lokal tidak dapat diekspor.", true);
  }
});
