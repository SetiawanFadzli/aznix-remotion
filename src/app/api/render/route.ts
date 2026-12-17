import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import os from "os";
import { spawn } from "child_process";
import { renderJobs } from "@/lib/renderJobs";
import { verifyPcRenderAllowed } from "@/server/pcTimeGuard.mjs";

export async function POST(req: NextRequest) {
  try {
    const timeCheck = await verifyPcRenderAllowed();
    if (!timeCheck.allowed) {
      return NextResponse.json(
        { error: timeCheck.reason || "Masa aktif render PC telah berakhir." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      code = "",
      durationInFrames = 180,
      fps = 30,
      aspectRatio = "16:9",
      quality = "720p",
      pixelFormat = "yuv420p",
    } = body;

    const validPixelFormats = [
      "yuv420p",
      "yuva420p",
      "yuv422p",
      "yuv444p",
      "yuv420p10le",
      "yuv422p10le",
      "yuv444p10le",
      "yuva444p10le",
    ];
    const safePixelFormat = validPixelFormats.includes(pixelFormat)
      ? pixelFormat
      : "yuv420p";

    if (!code || typeof code !== "string" || code.trim().length === 0) {
      return NextResponse.json(
        { error: "Kode Remotion tidak boleh kosong." },
        { status: 400 }
      );
    }

    // Determine composition ID based on quality and aspectRatio
    let compositionId = "DynamicVideo-Landscape-720p";

    if (quality === "4K") {
      if (aspectRatio === "9:16") {
        compositionId = "DynamicVideo-Portrait-4K";
      } else if (aspectRatio === "1:1") {
        compositionId = "DynamicVideo-Square-4K";
      } else {
        compositionId = "DynamicVideo-Landscape-4K";
      }
    } else if (quality === "1080p") {
      if (aspectRatio === "9:16") {
        compositionId = "DynamicVideo-Portrait";
      } else if (aspectRatio === "1:1") {
        compositionId = "DynamicVideo-Square";
      } else {
        compositionId = "DynamicVideo-Landscape";
      }
    } else {
      // 720p (default)
      if (aspectRatio === "9:16") {
        compositionId = "DynamicVideo-Portrait-720p";
      } else if (aspectRatio === "1:1") {
        compositionId = "DynamicVideo-Square-720p";
      } else {
        compositionId = "DynamicVideo-Landscape-720p";
      }
    }

    const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    // Prepare output directory
    const outputDir = path.resolve(process.cwd(), "public", "renders");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const fileExt =
      safePixelFormat === "yuva420p"
        ? "webm"
        : safePixelFormat === "yuva444p10le"
        ? "mov"
        : "mp4";
    const outputFileName = `video-${Date.now()}.${fileExt}`;
    const outputLocation = path.join(outputDir, outputFileName);

    // Initialize job in memory
    renderJobs.set(jobId, {
      id: jobId,
      status: "bundling",
      progress: 0,
      renderedFrames: 0,
      totalFrames: durationInFrames,
    });

    // Write render parameters for isolated worker
    const tempParamsPath = path.join(os.tmpdir(), `${jobId}_params.json`);
    fs.writeFileSync(
      tempParamsPath,
      JSON.stringify({
        code,
        compositionId,
        durationInFrames,
        fps,
        pixelFormat: safePixelFormat,
        outputLocation,
      }),
      "utf-8"
    );

    const workerScript = path.resolve(
      process.cwd(),
      "src/server/renderWorker.mjs"
    );

    console.log(`[Spawn] Launching worker for ${jobId}`);

    const nodeBinary = process.execPath || "node";
    const worker = spawn(nodeBinary, [workerScript, tempParamsPath], {
      cwd: process.cwd(),
      env: process.env,
    });

    worker.stdout.on("data", (data: Buffer) => {
      const text = data.toString();
      const lines = text.split("\n");

      for (const line of lines) {
        if (line.startsWith("PROGRESS:")) {
          const parts = line.trim().split(":");
          const percent = parseInt(parts[1], 10) || 0;
          const frames = parseInt(parts[2], 10) || 0;

          const job = renderJobs.get(jobId);
          if (job) {
            job.status = "rendering";
            job.progress = percent;
            job.renderedFrames = frames;
          }
        }
      }
    });

    let stderrBuffer = "";
    worker.stderr.on("data", (data: Buffer) => {
      const text = data.toString();
      stderrBuffer = (stderrBuffer + text).slice(-2000);
      console.error(`[Worker ${jobId} stderr]:`, text);
    });

    worker.on("close", (code) => {
      // Clean up temp params file
      try {
        if (fs.existsSync(tempParamsPath)) {
          fs.unlinkSync(tempParamsPath);
        }
      } catch {}

      const job = renderJobs.get(jobId);
      if (job) {
        if (code === 0) {
          job.status = "done";
          job.progress = 100;
          job.fileName = outputFileName;
          job.downloadUrl = `/api/download?file=${outputFileName}`;
          console.log(`[Worker ${jobId}] Done! Saved to ${outputLocation}`);
        } else {
          job.status = "error";
          const firstErrorLine = stderrBuffer
            .split("\n")
            .find((l) => /Error:|TypeError:|SyntaxError:/i.test(l));
          job.error = firstErrorLine
            ? firstErrorLine.trim()
            : `Worker process exited with code ${code}`;
          console.error(`[Worker ${jobId}] Failed with exit code ${code}`);
        }
      }
    });

    return NextResponse.json({
      success: true,
      jobId,
    });
  } catch (error: any) {
    console.error("[Render API Error]:", error);
    return NextResponse.json(
      {
        error: "Gagal memulai render video",
        details: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}
