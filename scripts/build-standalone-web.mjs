import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const rootDir = process.cwd();
const apiDir = path.join(rootDir, "src", "app", "api");
const apiBackupDir = path.join(rootDir, "src", "app", "_api_disabled");
const outDir = path.join(rootDir, ".next-apk");
const capWebDir = path.join(rootDir, "capacitor-web");
const limitUrlFile = path.join(rootDir, "LIMIT_API_URL.txt");

function cleanDir(dir) {
  if (fs.existsSync(dir)) {
    try {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      // ignore locked folder on Windows; next build overwrites outputs
    }
  }
}

let limitApiUrl = process.env.NEXT_PUBLIC_LIMIT_API_URL || "";
if (!limitApiUrl && fs.existsSync(limitUrlFile)) {
  limitApiUrl = fs.readFileSync(limitUrlFile, "utf-8").trim();
}

try {
  if (fs.existsSync(apiDir)) {
    fs.renameSync(apiDir, apiBackupDir);
  }
  cleanDir(path.join(rootDir, ".next", "dev", "types"));
  cleanDir(outDir);

  console.log("[APK Build] Building Next.js static export for standalone APK...");
  if (limitApiUrl) {
    console.log("[APK Build] Using Limit API URL:", limitApiUrl);
  } else {
    console.log("[APK Build] LIMIT_API_URL.txt not set -> using local SharedPreferences limit.");
  }

  execSync("npx next build", {
    stdio: "inherit",
    env: {
      ...process.env,
      STANDALONE_APK: "true",
      NEXT_PUBLIC_STANDALONE_APK: "true",
      NEXT_PUBLIC_LIMIT_API_URL: limitApiUrl,
    },
  });

  cleanDir(capWebDir);
  fs.cpSync(outDir, capWebDir, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      if (base === "renders" || base.endsWith(".mp4") || /^frame_\d+\.png$/.test(base)) return false;
      return true;
    },
  });
  console.log("[APK Build] Static web bundle copied to capacitor-web/");
} finally {
  if (fs.existsSync(apiBackupDir)) {
    fs.renameSync(apiBackupDir, apiDir);
  }
}
