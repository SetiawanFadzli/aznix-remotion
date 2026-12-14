"use client";

import React, { useMemo } from "react";
import { Player } from "@remotion/player";
import { CodeComposition, CodeCompositionProps } from "@/remotion/CodeComposition";
import { calculateDurationInFrames } from "@/remotion/timing";

interface CodeVideoPlayerProps {
  compositionProps: CodeCompositionProps;
  aspectRatio: "16:9" | "9:16" | "1:1";
}

export const CodeVideoPlayer: React.FC<CodeVideoPlayerProps> = ({
  compositionProps,
  aspectRatio,
}) => {
  const { width, height } = useMemo(() => {
    switch (aspectRatio) {
      case "9:16":
        return { width: 1080, height: 1920 };
      case "1:1":
        return { width: 1080, height: 1080 };
      case "16:9":
      default:
        return { width: 1920, height: 1080 };
    }
  }, [aspectRatio]);

  const hasTerminal = Boolean(
    compositionProps.showTerminal &&
      compositionProps.terminalOutput &&
      compositionProps.terminalOutput.trim().length > 0
  );

  const durationInFrames = useMemo(() => {
    return calculateDurationInFrames(
      compositionProps.code.length,
      compositionProps.typingSpeed ?? 2.2,
      30,
      hasTerminal
    );
  }, [compositionProps.code.length, compositionProps.typingSpeed, hasTerminal]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-2 sm:p-4">
      <div
        className="relative overflow-hidden rounded-2xl shadow-2xl border border-slate-800 bg-slate-950/70 backdrop-blur"
        style={{
          width: "100%",
          maxHeight: "75vh",
          aspectRatio: aspectRatio === "9:16" ? "9 / 16" : aspectRatio === "1:1" ? "1 / 1" : "16 / 9",
          maxWidth: aspectRatio === "9:16" ? "420px" : aspectRatio === "1:1" ? "580px" : "100%",
        }}
      >
        <Player
          component={CodeComposition}
          inputProps={compositionProps}
          durationInFrames={durationInFrames}
          compositionWidth={width}
          compositionHeight={height}
          fps={30}
          style={{
            width: "100%",
            height: "100%",
          }}
          controls
          loop
          autoPlay={false}
        />
      </div>

      {/* Video specs info */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs font-mono text-slate-400">
        <span className="bg-slate-900/80 px-3 py-1 rounded-full border border-slate-800">
          📐 {width}x{height} ({aspectRatio})
        </span>
        <span className="bg-slate-900/80 px-3 py-1 rounded-full border border-slate-800">
          ⏱️ {(durationInFrames / 30).toFixed(1)}s ({durationInFrames} frames)
        </span>
        <span className="bg-slate-900/80 px-3 py-1 rounded-full border border-slate-800">
          ⚡ 30 FPS
        </span>
        {hasTerminal && (
          <span className="bg-emerald-950/60 text-emerald-400 px-3 py-1 rounded-full border border-emerald-800/60 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Terminal Output
          </span>
        )}
      </div>
    </div>
  );
};
