(() => {
  const config = window.TANI_MAKMUR_SUPABASE_CONFIG;
  const sdk = window.supabase;
  window.taniMakmurSupabase = null;
  window.taniMakmurSupabaseError = null;

  if (!config || !config.url || !config.publishableKey) return;
  if (!sdk || typeof sdk.createClient !== "function") {
    window.taniMakmurSupabaseError =
      "Library Supabase tidak dapat dimuat. Periksa koneksi internet.";
    console.error(window.taniMakmurSupabaseError);
    return;
  }

  try {
    window.taniMakmurSupabase = sdk.createClient(
      config.url,
      config.publishableKey,
    );
  } catch (error) {
    window.taniMakmurSupabaseError =
      "Konfigurasi Supabase tidak valid. Periksa Project URL dan publishable key.";
    console.error(window.taniMakmurSupabaseError, error);
  }
})();
