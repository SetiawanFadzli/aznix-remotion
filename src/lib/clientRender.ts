"use client";

import React from "react";
import { createRoot } from "react-dom/client";
import { Thumbnail } from "@remotion/player";
import { Muxer, ArrayBufferTarget } from "mp4-muxer";
import { transpileRemotionCode } from "@/lib/transpileRemotion";

export interface ClientRenderOptions {
  code: string;
  durationInFrames: number;
  fps: number;
  aspectRatio: "16:9" | "9:16" | "1:1";
  quality: "720p" | "1080p" | "4K";
  onProgress?: (percent: number, renderedFrames: number, totalFrames: number) => void;
}

function getDimensions(
  aspectRatio: "16:9" | "9:16" | "1:1",
  quality: "720p" | "1080p" | "4K"
) {
  if (quality === "4K") {
    if (aspectRatio === "9:16") return { width: 2160, height: 3840 };
    if (aspectRatio === "1:1") return { width: 2160, height: 2160 };
    return { width: 3840, height: 2160 };
  }
  if (quality === "1080p") {
    if (aspectRatio === "9:16") return { width: 1080, height: 1920 };
    if (aspectRatio === "1:1") return { width: 1080, height: 1080 };
    return { width: 1920, height: 1080 };
  }
  if (aspectRatio === "9:16") return { width: 720, height: 1280 };
  if (aspectRatio === "1:1") return { width: 720, height: 720 };
  return { width: 1280, height: 720 };
}

function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

async function captureContainerToCanvas(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  ctx.clearRect(0, 0, width, height);

  // 1. If there is a WebGL/2D canvas (e.g. ThreeCanvas), draw it first
  const innerCanvas = container.querySelector("canvas");
  if (innerCanvas && innerCanvas.width > 0 && innerCanvas.height > 0) {
    ctx.drawImage(innerCanvas, 0, 0, width, height);
  }

  // 2. If there is a primary SVG element, serialize it directly for crisp vector rasterization
  const svgEl = container.querySelector("svg");
  if (svgEl) {
    const cloned = svgEl.cloneNode(true) as SVGSVGElement;
    cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    cloned.setAttribute("width", String(width));
    cloned.setAttribute("height", String(height));
    const svgXml = new XMLSerializer().serializeToString(cloned);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgXml)}`;
    const img = await loadImage(dataUrl);
    ctx.drawImage(img, 0, 0, width, height);
    return;
  }

  // 3. Fallback: foreignObject capture for HTML/CSS-based Remotion compositions
  if (!innerCanvas) {
    const wrapperHtml = container.innerHTML;
    const foSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;overflow:hidden;">${wrapperHtml}</div>
      </foreignObject>
    </svg>`;
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(foSvg)}`;
    const img = await loadImage(dataUrl);
    ctx.drawImage(img, 0, 0, width, height);
  }
}

async function pickSupportedCodec(width: number, height: number, bitrate: number, fps: number) {
  const candidates = ["avc1.640033", "avc1.64002a", "avc1.4d002a", "avc1.42001f"];
  for (const codec of candidates) {
    try {
      const check = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
      });
      if (check.supported) return codec;
    } catch {
      // try next
    }
  }
  return "avc1.42001f";
}

export async function renderVideoClientSide({
  code,
  durationInFrames,
  fps,
  aspectRatio,
  quality,
  onProgress,
}: ClientRenderOptions): Promise<{ blob: Blob; fileName: string }> {
  if (typeof VideoEncoder === "undefined") {
    throw new Error(
      "Perangkat / WebView ini belum mendukung WebCodecs (VideoEncoder) untuk render MP4 offline."
    );
  }

  const { component: DynamicComponent, error } = transpileRemotionCode(code);
  if (error || !DynamicComponent) {
    throw new Error(error || "Komponen Remotion tidak valid.");
  }

  const { width, height } = getDimensions(aspectRatio, quality);
  const bitrate =
    quality === "4K" ? 35_000_000 : quality === "1080p" ? 16_000_000 : 8_000_000;

  // Offscreen render host
  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-99999px";
  host.style.top = "0";
  host.style.width = `${width}px`;
  host.style.height = `${height}px`;
  host.style.overflow = "hidden";
  host.style.pointerEvents = "none";
  host.style.zIndex = "-1";
  document.body.appendChild(host);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    document.body.removeChild(host);
    throw new Error("Gagal membuat Canvas 2D context.");
  }

  const root = createRoot(host);
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: "avc",
      width,
      height,
    },
    fastStart: "in-memory",
  });

  const codec = await pickSupportedCodec(width, height, bitrate, fps);
  let encoderError: Error | null = null;

  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      muxer.addVideoChunk(chunk, meta);
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  encoder.configure({
    codec,
    width,
    height,
    bitrate,
    framerate: fps,
  });

  const frameDurationUs = Math.round(1_000_000 / fps);

  try {
    for (let frame = 0; frame < durationInFrames; frame++) {
      if (encoderError) throw encoderError;

      root.render(
        React.createElement(Thumbnail, {
          component: DynamicComponent,
          compositionWidth: width,
          compositionHeight: height,
          durationInFrames,
          fps,
          frameToDisplay: frame,
          style: { width: `${width}px`, height: `${height}px` },
        })
      );

      await waitForPaint();
      await captureContainerToCanvas(host, canvas, ctx, width, height);

      const timestampUs = Math.round((frame * 1_000_000) / fps);
      const videoFrame = new VideoFrame(canvas, {
        timestamp: timestampUs,
        duration: frameDurationUs,
      });

      // Avoid overflowing encoder queue on mobile devices
      while (encoder.encodeQueueSize > 8) {
        await new Promise((r) => setTimeout(r, 10));
      }

      encoder.encode(videoFrame, { keyFrame: frame % fps === 0 });
      videoFrame.close();

      if (onProgress) {
        const percent = Math.round(((frame + 1) / durationInFrames) * 100);
        onProgress(percent, frame + 1, durationInFrames);
      }
    }

    await encoder.flush();
    if (encoderError) throw encoderError;
    muxer.finalize();

    const blob = new Blob([target.buffer], { type: "video/mp4" });
    const fileName = `video-${Date.now()}.mp4`;
    return { blob, fileName };
  } finally {
    try {
      encoder.close();
    } catch {}
    try {
      root.unmount();
    } catch {}
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}
