# Panduan Server Limit 2x Render (Kebal Uninstall/Reinstall, Gratis)

Agar limit **2 kali render** di APK **tetap berlaku meskipun pengguna uninstall lalu install ulang**, APK mengecek `ANDROID_ID` perangkat ke server kecil (< 1 KB per cek) menggunakan **Cloudflare Workers + KV** (gratis tanpa kartu kredit).

## Langkah Setup (Sekali Saja, ±3 Menit)

1. **Buat KV Namespace di Cloudflare**
   - Login ke https://dash.cloudflare.com (gratis).
   - Masuk ke menu **Workers & Pages → KV** → klik **Create a namespace**, beri nama `aznix_device_limits`.

2. **Buat Worker**
   - Masuk ke **Workers & Pages → Create → Create Worker**, beri nama misalnya `aznix-limit`.
   - Klik **Deploy**, lalu klik **Edit code**.
   - Salin seluruh isi file `limit-server/cloudflare-worker.js` ke editor Worker, lalu klik **Deploy**.

3. **Hubungkan KV ke Worker**
   - Di halaman Worker Anda, buka tab **Settings → Bindings → Add → KV Namespace**.
   - **Variable name:** `DEVICE_LIMITS` (harus persis sama).
   - **KV namespace:** pilih `aznix_device_limits`, lalu **Deploy/Save**.

4. **Masukkan URL Worker ke APK**
   - Salin URL Worker Anda (contoh: `https://aznix-limit.username.workers.dev`).
   - Buat/isi file `LIMIT_API_URL.txt` di folder project ini dengan URL tersebut (1 baris saja).
   - Jalankan `BUILD_APK.bat` untuk mem-build ulang `app-debug.apk`.

> **Catatan:**
> - Limit **hanya** berlaku di APK HP (`STANDALONE_APK`). Versi PC (`START.bat`) tetap bebas tanpa limit.
> - Jika `LIMIT_API_URL.txt` belum diisi, APK tetap membatasi 2x render secara lokal via `SharedPreferences` (untuk testing). Setelah `LIMIT_API_URL.txt` diisi dan di-build ulang, limit menjadi **kebal uninstall/reinstall**.
