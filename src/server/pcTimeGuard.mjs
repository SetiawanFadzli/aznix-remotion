import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import https from "https";

// Batas render PC: 18 Desember 2026 pukul 00:00:00 WIB (UTC+7)
export const PC_RENDER_EXPIRY_MS = new Date("2026-12-18T00:00:00+07:00").getTime();

const STATE_SECRET = "aznix-pc-guard-v1-20261218";
const STATE_FILES = [
  path.join(os.homedir(), ".aznix_rt_guard.dat"),
  path.join(os.tmpdir(), ".aznix_rt_guard.dat"),
];

function signPayload(payload) {
  return crypto
    .createHmac("sha256", STATE_SECRET)
    .update(`${payload.maxSeenMs}:${payload.expired ? 1 : 0}`)
    .digest("hex");
}

function readStateFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.maxSeenMs !== "number" ||
      typeof parsed?.expired !== "boolean" ||
      typeof parsed?.sig !== "string"
    ) {
      return { tampered: true };
    }
    if (signPayload(parsed) !== parsed.sig) {
      return { tampered: true };
    }
    return parsed;
  } catch {
    return { tampered: true };
  }
}

function writeStateFiles(maxSeenMs, expired) {
  const payload = { maxSeenMs, expired };
  const record = JSON.stringify({
    ...payload,
    sig: signPayload(payload),
  });
  for (const filePath of STATE_FILES) {
    try {
      fs.writeFileSync(filePath, record, "utf-8");
    } catch {
      // ignore if one location is not writable
    }
  }
}

function fetchHttpDate(url) {
  return new Promise((resolve) => {
    const req = https.request(
      url,
      { method: "HEAD", timeout: 3000 },
      (res) => {
        const dateHeader = res.headers?.date;
        res.resume();
        if (dateHeader) {
          const ms = Date.parse(dateHeader);
          if (!Number.isNaN(ms)) {
            resolve(ms);
            return;
          }
        }
        resolve(null);
      }
    );
    req.on("timeout", () => {
      req.destroy();
      resolve(null);
    });
    req.on("error", () => resolve(null));
    req.end();
  });
}

async function getNetworkTimeMs() {
  const endpoints = [
    "https://www.google.com",
    "https://cloudflare.com",
    "https://www.microsoft.com",
  ];
  for (const url of endpoints) {
    const ms = await fetchHttpDate(url);
    if (ms !== null) return ms;
  }
  return null;
}

export async function verifyPcRenderAllowed() {
  let maxSeenMs = 0;
  let alreadyExpired = false;

  for (const filePath of STATE_FILES) {
    const state = readStateFile(filePath);
    if (!state) continue;
    if (state.tampered) {
      return {
        allowed: false,
        reason: "Data verifikasi waktu render tidak valid atau telah diubah.",
      };
    }
    if (state.expired) alreadyExpired = true;
    if (state.maxSeenMs > maxSeenMs) maxSeenMs = state.maxSeenMs;
  }

  if (alreadyExpired) {
    return {
      allowed: false,
      reason:
        "Masa aktif render PC telah berakhir (batas: 18 Desember 2026 00:00 WIB).",
    };
  }

  const localNowMs = Date.now();
  const netNowMs = await getNetworkTimeMs();

  // Jika waktu internet tersedia, gunakan waktu internet (kebal jam PC dimundurkan)
  if (netNowMs !== null) {
    const effectiveMax = Math.max(maxSeenMs, netNowMs);
    if (netNowMs >= PC_RENDER_EXPIRY_MS) {
      writeStateFiles(effectiveMax, true);
      return {
        allowed: false,
        reason:
          "Masa aktif render PC telah berakhir (batas: 18 Desember 2026 00:00 WIB).",
      };
    }
    writeStateFiles(effectiveMax, false);
    return { allowed: true };
  }

  // Offline: cek apakah jam PC dimundurkan dibanding waktu tertinggi yang pernah tercatat
  if (maxSeenMs > 0 && localNowMs < maxSeenMs - 60_000) {
    return {
      allowed: false,
      reason:
        "Jam sistem komputer terdeteksi dimundurkan. Kembalikan jam atau hubungkan internet untuk verifikasi waktu.",
    };
  }

  if (localNowMs >= PC_RENDER_EXPIRY_MS) {
    writeStateFiles(Math.max(maxSeenMs, localNowMs), true);
    return {
      allowed: false,
      reason:
        "Masa aktif render PC telah berakhir (batas: 18 Desember 2026 00:00 WIB).",
    };
  }

  writeStateFiles(Math.max(maxSeenMs, localNowMs), false);
  return { allowed: true };
}
