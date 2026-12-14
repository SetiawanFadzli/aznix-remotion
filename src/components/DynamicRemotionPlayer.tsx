"use client";

import React, { useMemo, Component, ReactNode } from "react";
import { Player } from "@remotion/player";
import { transpileRemotionCode } from "@/lib/transpileRemotion";
import { AlertCircle, RefreshCw } from "lucide-react";

interface DynamicRemotionPlayerProps {
  code: string;
  aspectRatio: "16:9" | "9:16" | "1:1";
  durationInFrames: number;
  fps: number;
  quality?: "720p" | "1080p" | "4K";
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackKey: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class PlayerErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: any): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || String(error),
    };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("[Remotion Player Runtime Error]:", error, errorInfo);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.fallbackKey !== this.props.fallbackKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: "" });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center p-6 bg-rose-50 text-rose-700">
          <AlertCircle className="w-8 h-8 text-rose-400 mb-2" />
          <h4 className="font-semibold text-sm mb-1 text-rose-800">
            Terjadi Kendala Saat Menjalankan Komponen
          </h4>
          <p className="text-xs text-rose-600 text-center font-mono whitespace-pre-wrap max-w-md">
            {this.state.errorMessage}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export const DynamicRemotionPlayer: React.FC<DynamicRemotionPlayerProps> = ({
  code,
  aspectRatio,
  durationInFrames,
  fps,
  quality = "720p",
}) => {
  const { width, height } = useMemo(() => {
    if (quality === "4K") {
      switch (aspectRatio) {
        case "9:16":
          return { width: 2160, height: 3840 };
        case "1:1":
          return { width: 2160, height: 2160 };
        case "16:9":
        default:
          return { width: 3840, height: 2160 };
      }
    }
    if (quality === "720p") {
      switch (aspectRatio) {
        case "9:16":
          return { width: 720, height: 1280 };
        case "1:1":
          return { width: 720, height: 720 };
        case "16:9":
        default:
          return { width: 1280, height: 720 };
      }
    }
    // 1080p (default)
    switch (aspectRatio) {
      case "9:16":
        return { width: 1080, height: 1920 };
      case "1:1":
        return { width: 1080, height: 1080 };
      case "16:9":
      default:
        return { width: 1920, height: 1080 };
    }
  }, [aspectRatio, quality]);

  // Transpile user's Remotion code on the fly
  const { component: DynamicComponent, error } = useMemo(() => {
    return transpileRemotionCode(code);
  }, [code]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
      <div
        className="relative overflow-hidden rounded-2xl shadow-xl shadow-pink-200/40 border border-pink-200/80 bg-slate-950"
        style={{
          width: "100%",
          maxHeight: "72vh",
          aspectRatio:
            aspectRatio === "9:16"
              ? "9 / 16"
              : aspectRatio === "1:1"
              ? "1 / 1"
              : "16 / 9",
          maxWidth:
            aspectRatio === "9:16"
              ? "380px"
              : aspectRatio === "1:1"
              ? "540px"
              : "100%",
        }}
      >
        {error ? (
          <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center p-6 bg-rose-50 text-rose-700">
            <AlertCircle className="w-8 h-8 text-rose-400 mb-2" />
            <h4 className="font-semibold text-sm mb-1 text-rose-800">
              Sintaks Belum Lengkap
            </h4>
            <p className="text-xs text-rose-600 text-center font-mono whitespace-pre-wrap max-w-md">
              {error}
            </p>
          </div>
        ) : DynamicComponent ? (
          <PlayerErrorBoundary fallbackKey={code}>
            <Player
              key={code.slice(0, 40) + "_" + code.length + "_" + aspectRatio}
              component={DynamicComponent}
              durationInFrames={durationInFrames}
              compositionWidth={width}
              compositionHeight={height}
              fps={fps}
              style={{
                width: "100%",
                height: "100%",
              }}
              controls
              loop
              autoPlay
            />
          </PlayerErrorBoundary>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-pink-400 text-sm">
            <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Menyiapkan komponen...
          </div>
        )}
      </div>

      {/* Video specs info */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs text-slate-500">
        <span className="bg-white px-3 py-1 rounded-full border border-pink-100 shadow-xs">
          📐 {width}×{height} ({aspectRatio})
        </span>
        <span className="bg-white px-3 py-1 rounded-full border border-pink-100 shadow-xs">
          ⏱️ {(durationInFrames / fps).toFixed(1)}s ({durationInFrames} frames)
        </span>
        <span className="bg-white px-3 py-1 rounded-full border border-pink-100 shadow-xs">
          ⚡ {fps} FPS
        </span>
        <span className="bg-pink-50 text-pink-600 px-3 py-1 rounded-full border border-pink-200/80 font-medium flex items-center gap-1.5 shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
          Live Preview
        </span>
      </div>
    </div>
  );
};
