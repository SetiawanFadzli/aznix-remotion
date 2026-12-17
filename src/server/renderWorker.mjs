import path from "path";
import fs from "fs";
import os from "os";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { verifyPcRenderAllowed } from "./pcTimeGuard.mjs";

const PERSISTENT_BUNDLE_DIR = path.join(os.tmpdir(), "aznix-remotion-bundle");
const BUNDLE_META_PATH = path.join(PERSISTENT_BUNDLE_DIR, ".bundle-meta.json");

function getSourceSignature() {
  const files = [
    path.resolve(process.cwd(), "src/remotion/dynamic/DynamicRoot.tsx"),
    path.resolve(process.cwd(), "src/lib/transpileRemotion.ts"),
    path.resolve(process.cwd(), "package.json"),
  ];
  return files
    .map((f) => (fs.existsSync(f) ? `${f}:${fs.statSync(f).mtimeMs}` : f))
    .join("|");
}

function isPersistentBundleValid() {
  try {
    if (!fs.existsSync(path.join(PERSISTENT_BUNDLE_DIR, "index.html"))) {
      return false;
    }
    if (!fs.existsSync(BUNDLE_META_PATH)) return false;
    const meta = JSON.parse(fs.readFileSync(BUNDLE_META_PATH, "utf-8"));
    return meta.signature === getSourceSignature();
  } catch {
    return false;
  }
}

export async function renderVideo({
  code,
  compositionId = "DynamicVideo-Landscape-720p",
  durationInFrames = 180,
  fps = 30,
  pixelFormat = "yuv420p",
  outputLocation,
  onProgress,
}) {
  const timeCheck = await verifyPcRenderAllowed();
  if (!timeCheck.allowed) {
    throw new Error(timeCheck.reason || "Masa aktif render PC telah berakhir.");
  }

  const entryPoint = path.resolve(
    process.cwd(),
    "src/remotion/dynamic/index.ts"
  );

  let serveUrl = PERSISTENT_BUNDLE_DIR;
  if (isPersistentBundleValid()) {
    console.log("[Worker] Reusing cached bundle at:", PERSISTENT_BUNDLE_DIR);
  } else {
    console.log("[Worker] Bundling dynamic entry point:", entryPoint);
    serveUrl = await bundle({
      entryPoint,
      outDir: PERSISTENT_BUNDLE_DIR,
      webpackOverride: (config) => ({
        ...config,
        cache: false, // Avoid corrupted cache pack files
        resolve: {
          ...config.resolve,
          alias: {
            ...(config.resolve?.alias || {}),
            "@": path.resolve(process.cwd(), "src"),
          },
        },
      }),
    });
    fs.writeFileSync(
      BUNDLE_META_PATH,
      JSON.stringify({ signature: getSourceSignature() }),
      "utf-8"
    );
    console.log("[Worker] Bundle cached at:", serveUrl);
  }

  const composition = await selectComposition({
    serveUrl,
    id: compositionId,
    inputProps: { code },
  });

  const cpuCount = os.cpus().length;
  const totalRamGB = os.totalmem() / (1024 * 1024 * 1024);
  const is4K = compositionId.includes("4K");
  const uses3D = /@remotion\/three|ThreeCanvas|from\s+["']three["']/.test(code);
  const concurrency =
    totalRamGB < 1.5
      ? 1
      : is4K
      ? Math.min(4, Math.max(2, Math.floor(cpuCount / 2)))
      : Math.min(6, Math.max(2, Math.floor(cpuCount * 0.75)));

  console.log(`[Worker] Rendering ${compositionId} (${durationInFrames} frames, pixelFormat: ${pixelFormat}, concurrency: ${concurrency}, 3D: ${uses3D})...`);

  const codecOptions =
    pixelFormat === "yuva420p"
      ? { codec: "vp9" }
      : pixelFormat === "yuva444p10le"
      ? { codec: "prores", proResProfile: "4444" }
      : { codec: "h264", crf: 14, x264Preset: "medium" };

  await renderMedia({
    composition: {
      ...composition,
      durationInFrames,
      fps,
    },
    serveUrl,
    ...codecOptions,
    pixelFormat,
    imageFormat: "png",
    concurrency,
    ...(uses3D ? { chromiumOptions: { gl: "angle" } } : {}),
    outputLocation,
    inputProps: { code },
    onProgress: (p) => {
      if (onProgress) {
        onProgress(p);
      }
    },
  });

  console.log("[Worker] Render complete ->", outputLocation);
  return outputLocation;
}

// Support CLI invocation: node renderWorker.mjs <paramsJsonPath>
if (process.argv[2]) {
  const paramsFile = process.argv[2];
  try {
    const params = JSON.parse(fs.readFileSync(paramsFile, "utf-8"));
    renderVideo({
      ...params,
      onProgress: ({ renderedFrames, progress }) => {
        const percent = Math.round(progress * 100);
        console.log(`PROGRESS:${percent}:${renderedFrames}`);
      },
    })
      .then(() => {
        console.log("DONE");
        process.exit(0);
      })
      .catch((err) => {
        console.error("ERROR:", err);
        process.exit(1);
      });
  } catch (err) {
    console.error("FATAL:", err);
    process.exit(1);
  }
}
