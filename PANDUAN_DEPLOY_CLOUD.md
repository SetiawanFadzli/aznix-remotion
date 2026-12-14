# Panduan Deploy ke Render.com (Gratis, Tanpa Kartu Kredit)

File `Dockerfile` dan `.dockerignore` di project ini sudah siap dipakai di **Render.com** (otomatis membaca variabel `PORT` dari Render dan menurunkan `concurrency` ke `1` pada server RAM kecil agar lebih hemat memori tanpa mengubah kualitas `crf: 14`).

## Langkah Deploy ke Render.com

1. **Upload Project ke GitHub**
   - Buat repository baru di GitHub (boleh **Private** atau **Public**).
   - Push seluruh isi folder project ini ke GitHub (folder `node_modules`, `.next`, `android`, `out`, `runtime` otomatis terabaikan jika memakai `.gitignore` / `.dockerignore`).

2. **Buat Web Service di Render.com**
   - Buka https://dashboard.render.com dan login (bisa pakai akun GitHub).
   - Klik **New +** → pilih **Web Service**.
   - Hubungkan repository GitHub project Anda.
   - Pada pengaturan:
     - **Language / Runtime:** pilih **Docker**
     - **Instance Type:** pilih **Free** (0$/bulan, tanpa kartu kredit)
   - Klik **Deploy Web Service** dan tunggu proses build Docker selesai (sekitar 5–10 menit).

3. **Hubungkan APK di HP ke URL Render.com**
   - Setelah status menjadi **Live**, salin URL dari Render (contoh: `https://aznix-remotion.onrender.com`).
   - Buka aplikasi **AznixRemotion** di HP.
   - Tap **Ganti Alamat Server**, masukkan URL `https://aznix-remotion.onrender.com`, lalu tap **Hubungkan & Buka Aplikasi**.

> **Catatan Penting (Paket Free Render.com 512 MB RAM):**
> - Jika tidak dipakai 15 menit, server akan *sleep* dan butuh ±30–60 detik untuk bangun saat pertama kali dibuka di APK.
> - Karena RAM gratis hanya 512 MB, render **720p** masih berpeluang jalan, namun render **1080p / 4K** atau scene **3D berat** tetap berisiko terkena *Out of Memory* (limit RAM server gratis).
