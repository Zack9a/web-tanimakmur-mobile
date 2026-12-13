(() => {
  const client = window.taniMakmurSupabase;
  if (!client) return;

  function showStoreError(message) {
    let status = document.querySelector("#online-store-status");
    if (!status) {
      status = document.createElement("p");
      status.id = "online-store-status";
      status.className = "catalog-note";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      const productList = document.querySelector("#product-list");
      if (productList) productList.before(status);
    }
    status.textContent = message;
    status.hidden = !message;
  }

  function validateProductRow(row) {
    if (
      !row ||
      typeof row.id !== "string" ||
      !/^custom-[0-9-]+$/.test(row.id) ||
      typeof row.name !== "string" ||
      !row.name.trim() ||
      typeof row.unit !== "string" ||
      !row.unit.trim() ||
      typeof row.description !== "string" ||
      !row.description.trim() ||
      (typeof row.price !== "number" && typeof row.price !== "string") ||
      (row.image_url !== null && typeof row.image_url !== "string")
    ) {
      throw new TypeError("Data produk online tidak valid.");
    }

    const price = Number(row.price);
    if (!Number.isSafeInteger(price) || price <= 0) {
      throw new TypeError("Harga produk online tidak valid.");
    }

    return {
      id: row.id,
      name: row.name,
      price,
      unit: row.unit,
      description: row.description,
      image: row.image_url || undefined,
    };
  }

  function validateSiteContent(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new TypeError("Konten situs online tidak valid.");
    }

    const content = {};
    Object.keys(defaultSiteContent).forEach((key) => {
      if (typeof value[key] !== "string" || !value[key].trim()) {
        throw new TypeError(`Konten situs "${key}" tidak valid.`);
      }
      content[key] = value[key];
    });
    const phoneDigits = content.whatsappNumber.replace(/\D/g, "");
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      throw new TypeError("Nomor WhatsApp pada konten online tidak valid.");
    }
    return content;
  }

  async function loadOnlineStore() {
    const [productsResult, imagesResult, contentResult] = await Promise.all([
      client.from("custom_products").select("*").order("created_at"),
      client.from("product_images").select("product_id,image_url"),
      client.from("site_content").select("content").eq("id", "main").maybeSingle(),
    ]);

    const failedResult = [productsResult, imagesResult, contentResult].find(
      (result) => result.error,
    );
    if (failedResult) throw failedResult.error;

    const customProducts = productsResult.data.map(validateProductRow);
    const images = {};
    imagesResult.data.forEach((row) => {
      if (
        !row ||
        typeof row.product_id !== "string" ||
        typeof row.image_url !== "string" ||
        !row.image_url
      ) {
        throw new TypeError("Data gambar online tidak valid.");
      }
      images[row.product_id] = row.image_url;
    });
    const content = contentResult.data
      ? validateSiteContent(contentResult.data.content)
      : { ...defaultSiteContent };

    applyCustomProducts(customProducts);
    productImages = images;
    renderCustomProducts();
    renderCatalog();
    renderProductImages();
    renderCart();
    applySiteContent(content);
    showStoreError("");
  }

  loadOnlineStore().catch((error) => {
    console.error("Data toko online gagal dimuat dari Supabase.", error);
    applyCustomProducts([]);
    productImages = {};
    renderCustomProducts();
    renderCatalog();
    renderProductImages();
    renderCart();
    applySiteContent(defaultSiteContent);
    showStoreError(
      "Katalog online gagal dimuat. Konten bawaan ditampilkan sementara.",
    );
  });
})();
