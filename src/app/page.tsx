"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { renderVideoClientSide } from "@/lib/clientRender";
import {
  Play,
  Download,
  Code2,
  Sliders,
  CheckCircle2,
  Video,
  Monitor,
  Smartphone,
  Square,
  RefreshCw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Zap,
} from "lucide-react";

type PixelFormatOption =
  | "yuv420p"
  | "yuva420p"
  | "yuv422p"
  | "yuv444p"
  | "yuv420p10le"
  | "yuv422p10le"
  | "yuv444p10le"
  | "yuva444p10le";

const PIXEL_FORMAT_OPTIONS: {
  value: PixelFormatOption;
  label: string;
  description: string;
}[] = [
  {
    value: "yuv420p",
    label: "yuv420p (Default)",
    description:
      "8-bit 4:2:0. Paling kompatibel untuk H.264 (.mp4), Adobe Stock, browser, dan pemutar video HP/PC.",
  },
  {
    value: "yuva420p",
    label: "yuva420p (Alpha)",
    description:
      "8-bit 4:2:0 dengan alpha channel (latar transparan). Otomatis memakai codec VP9 (.webm).",
  },
  {
    value: "yuv422p",
    label: "yuv422p",
    description:
      "8-bit 4:2:2. Sampling warna horizontal lebih rapat dari 4:2:0, cocok untuk editing.",
  },
  {
    value: "yuv444p",
    label: "yuv444p",
    description:
      "8-bit 4:4:4 tanpa pengurangan resolusi warna. Sangat tajam untuk teks & vektor, tapi sebagian HP/browser tidak mendukung H.264 4:4:4.",
  },
  {
    value: "yuv420p10le",
    label: "yuv420p10le (10-bit)",
    description:
      "10-bit 4:2:0. Gradasi warna lebih halus dan mengurangi color banding pada background gradien.",
  },
  {
    value: "yuv422p10le",
    label: "yuv422p10le (10-bit)",
    description:
      "10-bit 4:2:2. Detail warna dan gradasi tinggi untuk workflow editing profesional.",
  },
  {
    value: "yuv444p10le",
    label: "yuv444p10le (10-bit)",
    description:
      "10-bit 4:4:4. Akurasi warna dan ketajaman maksimal tanpa chroma subsampling.",
  },
  {
    value: "yuva444p10le",
    label: "yuva444p10le (10-bit Alpha)",
    description:
      "10-bit 4:4:4 dengan alpha channel (transparan). Otomatis memakai Apple ProRes 4444 (.mov).",
  },
];

// Dynamically import player to avoid SSR hydration issues
const DynamicRemotionPlayer = dynamic(
  () =>
    import("@/components/DynamicRemotionPlayer").then(
      (mod) => mod.DynamicRemotionPlayer
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-80 flex items-center justify-center bg-pink-50/40 rounded-2xl border border-pink-100 text-pink-400">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Memuat Player...
      </div>
    ),
  }
);

const DEFAULT_CODE = `import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const HighwayDrive: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const time = frame / fps;

  const mountainOffset = (frame * 1.5) % 1920;
  const cityOffset = (frame * 4) % 1920;
  const lampOffset = (frame * 18) % 640;
  const roadLineOffset = (frame * 28) % 240;

  const carBounce = Math.sin(frame * 0.45) * 2.5;
  const carPitch = Math.sin(frame * 0.25) * 0.4;
  const wheelRotation = (frame * 22) % 360;

  const carX = interpolate(Math.sin(time * 0.8), [-1, 1], [340, 420]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0f172a', overflow: 'hidden' }}>
      <svg
        viewBox="0 0 1920 1080"
        width={width}
        height={height}
        style={{ width: '100%', height: '100%' }}
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="45%" stopColor="#312e81" />
            <stop offset="75%" stopColor="#be185d" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>

          <linearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>

          <linearGradient id="roadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0a0f1d" />
          </linearGradient>

          <linearGradient id="headlightBeam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>

          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Langit & Matahari */}
        <rect width="1920" height="640" fill="url(#skyGrad)" />
        <circle cx="960" cy="460" r="140" fill="url(#sunGrad)" filter="url(#glow)" />

        {/* Pegunungan */}
        <g transform={\`translate(\${-mountainOffset}, 0)\`}>
          <path
            d="M 0,540 Q 240,410 480,540 T 960,540 T 1440,540 T 1920,540 T 2400,540 T 2880,540 T 3360,540 T 3840,540 L 3840,640 L 0,640 Z"
            fill="#1e1b4b"
            opacity="0.85"
          />
        </g>

        {/* Gedung Kota */}
        <g transform={\`translate(\${-cityOffset}, 0)\`}>
          {Array.from({ length: 40 }).map((_, i) => (
            <rect
              key={i}
              x={i * 100}
              y={580 - (70 + ((i * 37) % 110))}
              width={75}
              height={120}
              fill="#13182b"
              opacity="0.95"
            />
          ))}
        </g>

        {/* Aspal */}
        <rect x="0" y="580" width="1920" height="500" fill="url(#roadGrad)" />
        <line x1="0" y1="620" x2="1920" y2="620" stroke="#eab308" strokeWidth="6" opacity="0.8" />
        <line x1="0" y1="920" x2="1920" y2="920" stroke="#f8fafc" strokeWidth="6" opacity="0.7" />

        {/* Marka Jalan */}
        <g transform={\`translate(\${-roadLineOffset}, 0)\`}>
          {Array.from({ length: 16 }).map((_, i) => (
            <rect
              key={i}
              x={i * 240}
              y="760"
              width="130"
              height="10"
              fill="#ffffff"
              opacity="0.85"
              rx="4"
            />
          ))}
        </g>

        {/* Lampu Jalan */}
        <g transform={\`translate(\${-lampOffset}, 0)\`}>
          {Array.from({ length: 6 }).map((_, i) => (
            <g key={i} transform={\`translate(\${i * 640}, 0)\`}>
              <line x1="600" y1="600" x2="600" y2="380" stroke="#64748b" strokeWidth="7" />
              <path d="M 600,380 Q 600,340 640,340 L 680,340" fill="none" stroke="#64748b" strokeWidth="6" />
              <circle cx="680" cy="344" r="8" fill="#fef08a" filter="url(#glow)" />
            </g>
          ))}
        </g>

        {/* Mobil */}
        <g transform={\`translate(\${carX}, \${630 + carBounce}) rotate(\${carPitch}, 180, 70)\`}>
          <polygon points="340,75 340,95 860,190 860,0" fill="url(#headlightBeam)" />
          <ellipse cx="170" cy="115" rx="190" ry="16" fill="#000000" opacity="0.65" />
          <path d="M 10,95 L 30,65 L 85,55 L 140,20 L 250,20 L 295,55 L 340,65 L 345,95 Z" fill="#e11d48" />
          <path d="M 145,25 L 245,25 L 280,55 L 105,55 Z" fill="#0f172a" />
          <path d="M 160,28 L 220,28 L 205,52 L 145,52 Z" fill="#38bdf8" opacity="0.4" />
          <rect x="0" y="45" width="25" height="6" fill="#be123c" rx="2" />
          <line x1="12" y1="51" x2="12" y2="65" stroke="#be123c" strokeWidth="4" />
          <line x1="25" y1="75" x2="335" y2="75" stroke="#be123c" strokeWidth="3" />
          <rect x="8" y="70" width="8" height="12" fill="#ef4444" rx="2" filter="url(#glow)" />
          <polygon points="338,70 345,72 345,84 338,82" fill="#fef08a" filter="url(#glow)" />

          {/* Roda Belakang */}
          <g transform="translate(75, 95)">
            <circle cx="0" cy="0" r="26" fill="#0f172a" stroke="#334155" strokeWidth="4" />
            <circle cx="0" cy="0" r="14" fill="#94a3b8" />
            <g transform={\`rotate(\${wheelRotation})\`}>
              <line x1="-12" y1="0" x2="12" y2="0" stroke="#0f172a" strokeWidth="3" />
              <line x1="0" y1="-12" x2="0" y2="12" stroke="#0f172a" strokeWidth="3" />
            </g>
          </g>

          {/* Roda Depan */}
          <g transform="translate(275, 95)">
            <circle cx="0" cy="0" r="26" fill="#0f172a" stroke="#334155" strokeWidth="4" />
            <circle cx="0" cy="0" r="14" fill="#94a3b8" />
            <g transform={\`rotate(\${wheelRotation})\`}>
              <line x1="-12" y1="0" x2="12" y2="0" stroke="#0f172a" strokeWidth="3" />
              <line x1="0" y1="-12" x2="0" y2="12" stroke="#0f172a" strokeWidth="3" />
            </g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export default HighwayDrive;`;

export default function HomePage() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [durationSeconds, setDurationSeconds] = useState(6);
  const [fps, setFps] = useState(30);
  const durationInFrames = Math.round(durationSeconds * fps);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("16:9");
  const [quality, setQuality] = useState<"720p" | "1080p" | "4K">("720p");
  const [pixelFormat, setPixelFormat] = useState<PixelFormatOption>("yuv420p");
  const [isAdvanceOpen, setIsAdvanceOpen] = useState(false);

  // State to expand or collapse settings sidebar
  const [isSettingsOpen, setIsSettingsOpen] = useState(true);

  // Render & progress state
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderStatusText, setRenderStatusText] = useState("");
  const [renderedResult, setRenderedResult] = useState<{
    downloadUrl: string;
    fileName: string;
    blob?: Blob;
  } | null>(null);

  const handleRenderVideo = async () => {
    if (!code.trim()) {
      alert("Masukkan kode Remotion terlebih dahulu.");
      return;
    }

    const isStandalone = process.env.NEXT_PUBLIC_STANDALONE_APK === "true";

    try {
      setIsRendering(true);
      setRenderProgress(0);
      setRenderStatusText("Memulai render...");
      setRenderedResult(null);

      if (isStandalone) {
        const result = await renderVideoClientSide({
          code,
          durationInFrames,
          fps,
          aspectRatio,
          quality,
          onProgress: (percent, renderedFrames, totalFrames) => {
            setRenderProgress(percent);
            setRenderStatusText(
              `Merender: ${percent}% (${renderedFrames}/${totalFrames} f)`
            );
          },
        });
        const blobUrl = URL.createObjectURL(result.blob);
        setIsRendering(false);
        setRenderProgress(100);
        setRenderedResult({
          downloadUrl: blobUrl,
          fileName: result.fileName,
          blob: result.blob,
        });
        return;
      }

      const response = await fetch("/api/render", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          durationInFrames,
          fps,
          aspectRatio,
          quality,
          pixelFormat,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.jobId) {
        throw new Error(data.details || data.error || "Gagal memulai render video");
      }

      const jobId = data.jobId;

      // Poll render progress every 400ms
      const pollInterval = setInterval(async () => {
        try {
          const res = await fetch(`/api/render-progress?id=${jobId}`);
          if (!res.ok) return;
          const job = await res.json();

          if (job.status === "bundling") {
            setRenderStatusText("Memproses komponen...");
          } else if (job.status === "rendering") {
            setRenderProgress(job.progress || 0);
            setRenderStatusText(
              `Merender: ${job.progress}% (${job.renderedFrames}/${job.totalFrames} f)`
            );
          } else if (job.status === "done") {
            clearInterval(pollInterval);
            setIsRendering(false);
            setRenderProgress(100);
            const rawUrl = job.downloadUrl || "";
            const downloadUrl = rawUrl.startsWith("/renders/")
              ? `/api/download?file=${encodeURIComponent(job.fileName || rawUrl.replace("/renders/", ""))}`
              : rawUrl;
            setRenderedResult({
              downloadUrl,
              fileName: job.fileName,
            });
          } else if (job.status === "error") {
            clearInterval(pollInterval);
            setIsRendering(false);
            alert(`Gagal merender video: ${job.error || "Unknown error"}`);
          }
        } catch {
          // ignore transient poll error
        }
      }, 400);
    } catch (err: any) {
      console.error(err);
      setIsRendering(false);
      alert(`Gagal merender video: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f9] text-slate-700">
      {/* Top Header */}
      <header className="border-b border-pink-100/80 bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-400 to-rose-400 flex items-center justify-center text-white shadow-sm shadow-pink-200">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-semibold text-base tracking-tight text-slate-800">
                AznixRemotion
              </span>
              <span className="text-[11px] text-pink-500 font-medium ml-2 px-2 py-0.5 rounded-full bg-pink-50 border border-pink-200/60">
                Studio
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isRendering && (
              <div className="hidden sm:flex items-center gap-2.5 bg-pink-50/80 border border-pink-200/60 px-3.5 py-1.5 rounded-xl text-xs font-medium text-pink-700">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-pink-500" />
                <span>{renderStatusText}</span>
                <div className="w-16 h-2 bg-pink-200/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-400 to-pink-500 transition-all duration-300"
                    style={{ width: `${renderProgress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              onClick={handleRenderVideo}
              disabled={isRendering}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl font-medium text-sm transition-all shadow-sm ${
                isRendering
                  ? "bg-pink-100 text-pink-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600 text-white shadow-pink-200 active:scale-98"
              }`}
            >
              {isRendering ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{renderProgress > 0 ? `${renderProgress}%` : "Merender..."}</span>
                </>
              ) : (
                <>
                  <Video className="w-4 h-4" />
                  <span>Render MP4</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-none pl-2 sm:pl-3 pr-3 sm:pr-6 py-4 w-full flex-1 flex flex-col lg:flex-row gap-4 items-start">
        
        {/* Kolom 1: PENGATURAN VIDEO (Bisa di-collapse ke sisi kiri & di-expand) */}
        <div
          className={`transition-all duration-300 ease-in-out shrink-0 ${
            isSettingsOpen ? "w-full lg:w-64 xl:w-72" : "w-auto"
          }`}
        >
          {isSettingsOpen ? (
            <div className="bg-white border border-pink-100 shadow-sm shadow-pink-100/60 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between pb-1 border-b border-pink-50">
                <div className="w-7 h-7 rounded-lg bg-pink-50 flex items-center justify-center text-pink-500">
                  <Sliders className="w-4 h-4" />
                </div>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  title="Sembunyikan Pengaturan"
                  className="w-7 h-7 rounded-lg hover:bg-pink-50 text-slate-400 hover:text-pink-600 flex items-center justify-center transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Aspect Ratio */}
              <div>
                <label className="text-xs text-slate-500 block mb-1.5 font-medium">Rasio Video</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAspectRatio("16:9")}
                    title="16:9 Landscape"
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-medium transition-all ${
                      aspectRatio === "16:9"
                        ? "bg-pink-50 border-pink-300 text-pink-700 shadow-xs font-semibold"
                        : "bg-slate-50/60 border-slate-100 text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>16:9</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAspectRatio("9:16")}
                    title="9:16 Shorts"
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-medium transition-all ${
                      aspectRatio === "9:16"
                        ? "bg-pink-50 border-pink-300 text-pink-700 shadow-xs font-semibold"
                        : "bg-slate-50/60 border-slate-100 text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>9:16</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAspectRatio("1:1")}
                    title="1:1 Square"
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-medium transition-all ${
                      aspectRatio === "1:1"
                        ? "bg-pink-50 border-pink-300 text-pink-700 shadow-xs font-semibold"
                        : "bg-slate-50/60 border-slate-100 text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>1:1</span>
                  </button>
                </div>
              </div>

              {/* Render Speed / Quality Preset */}
              <div>
                <label className="text-xs text-slate-500 block mb-1.5 font-medium flex items-center justify-between">
                  <span>Resolusi Render</span>
                  <span className="text-[10px] text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded font-mono">
                    {quality === "720p" ? "⚡ Cepat" : quality === "1080p" ? "💎 Full HD" : "✨ 4K UHD"}
                  </span>
                </label>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => setQuality("720p")}
                    className={`py-1.5 px-1 rounded-xl border text-xs font-medium transition-all flex items-center justify-center gap-1 ${
                      quality === "720p"
                        ? "bg-pink-50 border-pink-300 text-pink-700 font-semibold shadow-xs"
                        : "bg-slate-50/60 border-slate-100 text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Zap className="w-3 h-3 text-amber-500" />
                    <span>720p</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuality("1080p")}
                    className={`py-1.5 px-1 rounded-xl border text-xs font-medium transition-all flex items-center justify-center gap-1 ${
                      quality === "1080p"
                        ? "bg-pink-50 border-pink-300 text-pink-700 font-semibold shadow-xs"
                        : "bg-slate-50/60 border-slate-100 text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <span>1080p</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuality("4K")}
                    className={`py-1.5 px-1 rounded-xl border text-xs font-medium transition-all flex items-center justify-center gap-1 ${
                      quality === "4K"
                        ? "bg-pink-50 border-pink-300 text-pink-700 font-semibold shadow-xs"
                        : "bg-slate-50/60 border-slate-100 text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Sparkles className="w-3 h-3 text-pink-500" />
                    <span>4K</span>
                  </button>
                </div>
              </div>

              {/* Duration Slider */}
              <div className="pt-1">
                <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                  <span className="font-medium">Durasi Video</span>
                  <span className="font-semibold text-pink-600 font-mono">
                    {durationSeconds.toFixed(1)}s ({durationInFrames} f)
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="60"
                  step="1"
                  value={durationSeconds}
                  onChange={(e) => setDurationSeconds(parseInt(e.target.value, 10))}
                  className="w-full accent-pink-500 cursor-pointer"
                />
              </div>

              {/* Frame Rate (FPS) */}
              <div className="pt-1">
                <label className="text-xs text-slate-500 block mb-1.5 font-medium">Frame Rate</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFps(30)}
                    className={`py-1.5 rounded-xl border text-xs font-medium transition-all ${
                      fps === 30
                        ? "bg-pink-50 border-pink-300 text-pink-700 font-semibold shadow-xs"
                        : "bg-slate-50/60 border-slate-100 text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    30 FPS
                  </button>
                  <button
                    type="button"
                    onClick={() => setFps(60)}
                    className={`py-1.5 rounded-xl border text-xs font-medium transition-all ${
                      fps === 60
                        ? "bg-pink-50 border-pink-300 text-pink-700 font-semibold shadow-xs"
                        : "bg-slate-50/60 border-slate-100 text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    60 FPS
                  </button>
                </div>
              </div>

              {/* Advance Setting */}
              <div className="pt-2 border-t border-pink-50">
                <button
                  type="button"
                  onClick={() => setIsAdvanceOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-slate-600 hover:text-pink-600 transition-colors py-1"
                >
                  <span>Advance Setting</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isAdvanceOpen ? "rotate-180 text-pink-500" : "text-slate-400"
                    }`}
                  />
                </button>

                {isAdvanceOpen && (
                  <div className="mt-2 space-y-2">
                    <div>
                      <label
                        htmlFor="pixel-format-select"
                        className="text-xs text-slate-500 block mb-1.5 font-medium"
                      >
                        Pixel Format
                      </label>
                      <select
                        id="pixel-format-select"
                        value={pixelFormat}
                        onChange={(e) =>
                          setPixelFormat(e.target.value as PixelFormatOption)
                        }
                        className="w-full rounded-xl border border-pink-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-pink-300/40"
                      >
                        {PIXEL_FORMAT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="rounded-xl bg-pink-50/70 border border-pink-100 p-2.5 text-[11px] text-slate-600 leading-relaxed">
                      {
                        PIXEL_FORMAT_OPTIONS.find(
                          (opt) => opt.value === pixelFormat
                        )?.description
                      }
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Collapsed Rail (Cukup logo saja, pepet ke kiri browser) */
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              title="Buka Pengaturan Video"
              className="w-10 h-10 rounded-2xl bg-white border border-pink-200/80 hover:bg-pink-50 text-pink-500 shadow-sm shadow-pink-100 flex items-center justify-center transition-all hover:scale-105 active:scale-95 group"
            >
              <Sliders className="w-4 h-4 group-hover:hidden transition-all" />
              <ChevronRight className="w-4 h-4 hidden group-hover:block transition-all" />
            </button>
          )}
        </div>

        {/* Bagian Kanan: Kolom Kodingan (Tengah) & Kolom Preview (Kanan) */}
        <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-5 transition-all">
          {/* Kolom Kodingan Remotion */}
          <div className={`${isSettingsOpen ? "lg:col-span-7" : "lg:col-span-7 xl:col-span-7"} flex flex-col`}>
            <div className="bg-white border border-pink-100 shadow-sm shadow-pink-100/60 rounded-2xl p-4 sm:p-5 flex flex-col flex-1 h-full">
              <div className="flex items-center justify-between mb-3 pb-1 border-b border-pink-50">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 tracking-wide">
                  <Code2 className="w-4 h-4 text-pink-500" />
                  <span>Kodingan Remotion</span>
                </div>
                <span className="text-xs text-slate-400 font-mono">
                  {code.split("\n").length} baris
                </span>
              </div>

              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste kode komponen Remotion di sini..."
                spellCheck={false}
                className="w-full h-full min-h-[440px] lg:min-h-[500px] bg-slate-950 text-pink-100 font-mono text-xs p-4 rounded-xl border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300/40 transition-all resize-y leading-relaxed"
              />
            </div>
          </div>

          {/* Kolom Live Video Preview */}
          <div className={`${isSettingsOpen ? "lg:col-span-5" : "lg:col-span-5 xl:col-span-5"} flex flex-col gap-4`}>
            <div className="bg-white border border-pink-100 shadow-sm shadow-pink-100/60 rounded-2xl p-4 sm:p-5 flex flex-col flex-1 items-center justify-center">
              <div className="w-full flex items-center justify-between mb-3 px-1 pb-1 border-b border-pink-50">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 tracking-wide">
                  <Play className="w-4 h-4 text-pink-500" />
                  <span>Live Video Preview</span>
                </div>
                <span className="text-[11px] text-pink-600 font-medium bg-pink-50 px-2 py-0.5 rounded-full border border-pink-200/60">
                  Interactive
                </span>
              </div>

              <DynamicRemotionPlayer
                code={code}
                aspectRatio={aspectRatio}
                durationInFrames={durationInFrames}
                fps={fps}
                quality={quality}
              />
            </div>

            {/* Render Result Banner (if completed) */}
            {renderedResult && (
              <div className="bg-white border border-pink-200 shadow-md shadow-pink-100 rounded-2xl p-4 flex flex-col items-center gap-3 animate-in fade-in duration-200 text-center">
                <div className="w-9 h-9 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-slate-800">
                    Video Selesai Dirender!
                  </h4>
                  <p className="text-xs text-slate-500">
                    {renderedResult.fileName}
                  </p>
                </div>

                <a
                  href={renderedResult.downloadUrl}
                  download={renderedResult.fileName}
                  onClick={(e) => {
                    const bridge = (window as unknown as {
                      AndroidBridge?: { saveBase64Mp4: (b64: string, name: string) => void };
                    }).AndroidBridge;
                    if (bridge && renderedResult.blob) {
                      e.preventDefault();
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        if (typeof reader.result === "string") {
                          bridge.saveBase64Mp4(reader.result, renderedResult.fileName);
                        }
                      };
                      reader.readAsDataURL(renderedResult.blob);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600 text-white font-medium text-xs sm:text-sm transition-all shadow-sm shadow-pink-200"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh MP4</span>
                </a>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
