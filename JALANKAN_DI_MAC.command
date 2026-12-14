#!/bin/bash

# Arahkan ke direktori script
cd "$(dirname "$0")"

echo "=============================================================="
echo "           AZNIX REMOTION STUDIO (MACOS M1/M2/M3)             "
echo "=============================================================="
echo "  Memeriksa sistem macOS..."

# Cek apakah Node.js sudah terpasang di Mac
if ! command -v node >/dev/null 2>&1; then
    echo ""
    echo "[PERINGATAN] Node.js belum terpasang di Mac Anda."
    echo "Silakan unduh dan pasang Node.js untuk macOS dari:"
    echo "👉 https://nodejs.org/ (pilih versi LTS / Apple Silicon)"
    echo ""
    read -p "Tekan Enter setelah menginstall Node.js..."
fi

# Cek apakah node_modules adalah versi Mac atau belum ada
# Jika ada folder runtime (Windows) dan belum di-build untuk Mac
if [ ! -d "node_modules" ] || [ -f "node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe" ]; then
    echo ""
    echo "  [INFO] Menyiapkan paket dependensi untuk Mac (Apple Silicon)..."
    echo "  Proses ini hanya berjalan sekali saat pertama kali di Mac..."
    rm -rf node_modules .next
    npm install
    echo "  Membuat build produksi untuk macOS..."
    npm run build
fi

# Jalankan server dan buka browser
echo ""
echo "  Memulai server lokal di port 3001..."
node ./node_modules/next/dist/bin/next start -p 3001 &
SERVER_PID=$!

# Tunggu server aktif
for i in {1..30}; do
    if curl -s http://localhost:3001 >/dev/null; then
        break
    fi
    sleep 0.5
done

clear
echo "=============================================================="
echo "           AZNIX REMOTION STUDIO (MACOS APPLE SILICON)        "
echo "=============================================================="
echo "  STATUS : Aplikasi Berhasil Aktif & Siap Digunakan!"
echo "  URL    : http://localhost:3001"
echo ""
echo "  Membuka browser otomatis..."
echo "  Jangan tutup jendela Terminal ini selama menggunakan aplikasi."
echo "  Untuk keluar, tekan Ctrl + C di sini."
echo "=============================================================="

open http://localhost:3001

wait $SERVER_PID
