import { spawn, exec } from "child_process";
import path from "path";
import fs from "fs";
import http from "http";
import os from "os";

function getLanUrls(port) {
  const nets = os.networkInterfaces();
  const urls = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal && !net.address.startsWith("169.254.")) {
        urls.push(`http://${net.address}:${port}`);
      }
    }
  }
  return urls;
}

const rootDir = process.cwd();
const nodeBin = process.execPath;
const nextBin = path.join(rootDir, "node_modules", "next", "dist", "bin", "next");

console.log("==============================================================");
console.log("               AZNIX REMOTION STUDIO PORTABLE                ");
console.log("==============================================================");
console.log("  Memeriksa sistem...");

if (!fs.existsSync(nextBin)) {
  console.error("\n[ERROR] File binary Next.js tidak ditemukan di node_modules.");
  console.error("Pastikan seluruh folder 'AznixRemotion' dipindahkan secara utuh.");
  process.exit(1);
}

// Function to check if server on port 3003 is ready
function checkServerReady() {
  return new Promise((resolve) => {
    const req = http.get("http://localhost:3003", (res) => {
      resolve(true);
    });
    req.on("error", () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function main() {
  const isAlreadyRunning = await checkServerReady();

  if (isAlreadyRunning) {
    console.log("\n[INFO] Server sudah aktif di http://localhost:3003");
    console.log("Membuka browser Anda sekarang...");
    exec("start http://localhost:3003");
    return;
  }

  console.log("  Memulai server lokal di port 3003...");

  const server = spawn(nodeBin, [nextBin, "start", "-p", "3003"], {
    cwd: rootDir,
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: "3003",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  server.stdout.on("data", (data) => {
    const msg = data.toString();
    if (process.env.DEBUG) console.log(msg);
  });

  server.stderr.on("data", (data) => {
    const msg = data.toString();
    if (process.env.DEBUG) console.error(msg);
  });

  server.on("exit", (code) => {
    if (code !== 0 && code !== null) {
      console.error(`\n[ERROR] Server berhenti dengan kode keluar ${code}`);
    }
  });

  // Wait until server is responding
  let attempts = 0;
  const maxAttempts = 60; // 30 seconds max
  let ready = false;

  while (attempts < maxAttempts) {
    await new Promise((r) => setTimeout(r, 500));
    ready = await checkServerReady();
    if (ready) break;
    attempts++;
  }

  if (ready) {
    console.clear();
    console.log("==============================================================");
    console.log("               AZNIX REMOTION STUDIO PORTABLE                ");
    console.log("==============================================================");
    console.log("  STATUS : Aplikasi Berhasil Aktif & Siap Digunakan!");
    console.log("  URL    : http://localhost:3003");
    const lanUrls = getLanUrls(3003);
    if (lanUrls.length > 0) {
      console.log(`  HP/LAN : ${lanUrls.join(", ")}`);
    }
    console.log("");
    console.log("  Peramban (browser) otomatis terbuka.");
    console.log("  Anda dapat me-minimize jendela hitam ini saat menggunakan aplikasi.");
    console.log("  Untuk keluar / mematikan aplikasi, tekan Ctrl + C di sini.");
    console.log("==============================================================");

    exec("start http://localhost:3003");
  } else {
    console.error("\n[PERINGATAN] Server butuh waktu lebih lama untuk merespons.");
    console.error("Silakan buka manual browser Anda di http://localhost:3003");
  }

  // Graceful shutdown
  const cleanExit = () => {
    try {
      server.kill();
    } catch {}
    process.exit(0);
  };

  process.on("SIGINT", cleanExit);
  process.on("SIGTERM", cleanExit);
}

main().catch((err) => {
  console.error("Gagal menjalankan launcher:", err);
});
