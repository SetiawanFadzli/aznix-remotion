import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fileParam = searchParams.get("file") || searchParams.get("filename");

  if (!fileParam) {
    return NextResponse.json({ error: "Parameter file diperlukan" }, { status: 400 });
  }

  // Sanitize filename to prevent directory traversal
  const safeFilename = path.basename(fileParam);
  if (
    !safeFilename.endsWith(".mp4") &&
    !safeFilename.endsWith(".webm") &&
    !safeFilename.endsWith(".mov")
  ) {
    return NextResponse.json({ error: "Format file tidak valid" }, { status: 400 });
  }

  const filePath = path.resolve(process.cwd(), "public", "renders", safeFilename);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "File video tidak ditemukan" }, { status: 404 });
  }

  const stat = fs.statSync(filePath);
  const fileStream = fs.createReadStream(filePath);

  // Convert Node readable stream to web ReadableStream
  const webStream = new ReadableStream({
    start(controller) {
      fileStream.on("data", (chunk) => controller.enqueue(chunk));
      fileStream.on("end", () => controller.close());
      fileStream.on("error", (err) => controller.error(err));
    },
    cancel() {
      fileStream.destroy();
    },
  });

  const contentType = safeFilename.endsWith(".webm")
    ? "video/webm"
    : safeFilename.endsWith(".mov")
    ? "video/quicktime"
    : "video/mp4";

  return new Response(webStream, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": stat.size.toString(),
      "Content-Disposition": `attachment; filename="${safeFilename}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
