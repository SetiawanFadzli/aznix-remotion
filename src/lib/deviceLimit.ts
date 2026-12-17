"use client";

export const MAX_APK_RENDERS = 2;
// Batas waktu: mulai 16 Desember 2026 00:00 WIB sudah tidak bisa render di APK
export const APK_EXPIRY_ISO = "2026-12-16T00:00:00+07:00";
const APK_EXPIRY_MS = new Date(APK_EXPIRY_ISO).getTime();

interface AndroidBridgeType {
  getDeviceId: () => string;
  getLocalRenderCount: () => number;
  incrementLocalRenderCount: () => number;
  saveBase64Mp4: (base64Data: string, fileName: string) => void;
}

function getBridge(): AndroidBridgeType | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { AndroidBridge?: AndroidBridgeType };
  return w.AndroidBridge || null;
}

function getLimitApiUrl(): string {
  return (process.env.NEXT_PUBLIC_LIMIT_API_URL || "").trim().replace(/\/+$/, "");
}

export async function checkApkRenderQuota(): Promise<{
  allowed: boolean;
  reason?: string;
}> {
  if (process.env.NEXT_PUBLIC_STANDALONE_APK !== "true") {
    return { allowed: true };
  }

  if (Date.now() >= APK_EXPIRY_MS) {
    return {
      allowed: false,
      reason: "Masa aktif render aplikasi HP telah berakhir (batas: 16 Desember 2026).",
    };
  }

  const bridge = getBridge();
  if (!bridge) {
    return { allowed: true };
  }

  const localCount = bridge.getLocalRenderCount();
  if (localCount >= MAX_APK_RENDERS) {
    return {
      allowed: false,
      reason: `Batas render aplikasi HP (${MAX_APK_RENDERS}x) sudah habis untuk perangkat ini.`,
    };
  }

  const apiUrl = getLimitApiUrl();
  if (!apiUrl) {
    return { allowed: true };
  }

  const deviceId = bridge.getDeviceId();
  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "check", deviceId }),
    });
    if (!res.ok) {
      return {
        allowed: false,
        reason: "Gagal memverifikasi kuota render perangkat. Coba lagi.",
      };
    }
    const data = await res.json();
    if (!data.allowed || (typeof data.count === "number" && data.count >= MAX_APK_RENDERS)) {
      return {
        allowed: false,
        reason: `Batas render aplikasi HP (${MAX_APK_RENDERS}x) sudah habis untuk perangkat ini.`,
      };
    }
    return { allowed: true };
  } catch {
    return {
      allowed: false,
      reason: "Diperlukan koneksi internet untuk verifikasi kuota render perangkat.",
    };
  }
}

export async function consumeApkRenderQuota(): Promise<void> {
  if (process.env.NEXT_PUBLIC_STANDALONE_APK !== "true") return;

  const bridge = getBridge();
  if (!bridge) return;

  bridge.incrementLocalRenderCount();

  const apiUrl = getLimitApiUrl();
  if (!apiUrl) return;

  const deviceId = bridge.getDeviceId();
  try {
    await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "consume", deviceId }),
    });
  } catch {
    // Local count is already incremented
  }
}
