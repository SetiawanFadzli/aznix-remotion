import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { codeThemes, motionTheme } from "./theme";
import { tokenizeCode } from "./syntax";

export interface CodeCompositionProps extends Record<string, unknown> {
  code: string;
  language?: string;
  fileName?: string;
  themeId?: string;
  author?: string;
  fontSize?: number;
  typingSpeed?: number; // characters per frame
  showLineNumbers?: boolean;
  showTerminal?: boolean;
  terminalCommand?: string;
  terminalOutput?: string;
}

export const CodeComposition: React.FC<CodeCompositionProps> = ({
  code = "console.log('Hello, Remotion!');",
  language = "typescript",
  fileName = "index.ts",
  themeId = "oneDark",
  author = "@developer",
  fontSize = 20,
  typingSpeed = 2.2,
  showLineNumbers = true,
  showTerminal = true,
  terminalCommand = "$ node index.ts",
  terminalOutput = "Hello, Remotion!\nDone in 0.05s",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  const currentTheme = codeThemes[themeId] || codeThemes.oneDark;

  // 1. Entrance animation (frames 0 - 22)
  const entranceProgress = spring({
    frame,
    fps,
    config: motionTheme.spring.smooth,
  });

  const entranceOpacity = entranceProgress;
  const entranceTranslateY = interpolate(entranceProgress, [0, 1], [50, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const entranceScale = interpolate(entranceProgress, [0, 1], [0.94, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 2. Exit animation (last 15 frames)
  const exitFrames = 15;
  const exitStart = durationInFrames - exitFrames;
  const exitProgress = interpolate(frame, [exitStart, durationInFrames], [0, 1], {
    easing: motionTheme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = 1 - exitProgress;
  const exitScale = interpolate(exitProgress, [0, 1], [1, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 3. Subtle breathing micro-motion
  const breatheY = Math.sin((frame / fps) * 2) * 3;
  const breatheRotate = Math.sin((frame / fps) * 1.5) * 0.2;

  // 4. Code typing calculation
  const typingStartFrame = 20;
  const rawChars = Math.max(0, (frame - typingStartFrame) * typingSpeed);
  const visibleCharsCount = Math.min(code.length, Math.floor(rawChars));
  const isCodeTypingDone = visibleCharsCount >= code.length;
  const codeTypingDoneFrame = typingStartFrame + Math.ceil(code.length / typingSpeed);

  const currentCodeSlice = useMemo(() => {
    return code.slice(0, visibleCharsCount);
  }, [code, visibleCharsCount]);

  // Tokenize the visible code
  const tokens = useMemo(() => {
    return tokenizeCode(currentCodeSlice, language);
  }, [currentCodeSlice, language]);

  // Code cursor blink
  const showCodeCursor = !isCodeTypingDone || Math.floor(frame / 16) % 2 === 0;

  // 5. Terminal execution animation
  const terminalStartFrame = codeTypingDoneFrame + 8;
  const hasTerminal = Boolean(showTerminal && terminalOutput && terminalOutput.trim().length > 0);

  const terminalEntrance = hasTerminal
    ? spring({
        frame: frame - terminalStartFrame,
        fps,
        config: motionTheme.spring.snappy,
      })
    : 0;

  const commandStartFrame = terminalStartFrame + 10;
  const commandCharsCount = Math.min(
    terminalCommand.length,
    Math.max(0, Math.floor((frame - commandStartFrame) * 1.8))
  );
  const visibleCommand = terminalCommand.slice(0, commandCharsCount);
  const isCommandDone = commandCharsCount >= terminalCommand.length;

  const outputStartFrame = commandStartFrame + Math.ceil(terminalCommand.length / 1.8) + 8;
  const outputSpring = spring({
    frame: frame - outputStartFrame,
    fps,
    config: motionTheme.spring.smooth,
  });

  // Background Mesh animations
  const d1 = Math.sin(frame / 60) * 50;
  const d2 = Math.cos(frame / 50) * 40;

  // Line calculations
  const lines = currentCodeSlice.split("\n");
  const totalOriginalLines = Math.max(1, code.split("\n").length);

  // Responsive padding/sizing based on orientation
  const isPortrait = height > width;
  const containerWidth = isPortrait ? width * 0.94 : Math.min(width * 0.86, 1380);

  const codeAreaHeight = isPortrait
    ? hasTerminal ? "440px" : "600px"
    : hasTerminal ? "340px" : "460px";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: currentTheme.background,
        color: currentTheme.textColor,
        fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
        overflow: "hidden",
      }}
    >
      {/* Layer 1: Background Mesh Orbs */}
      <div
        style={{
          position: "absolute",
          width: width * 0.7,
          height: width * 0.7,
          borderRadius: "50%",
          top: -height * 0.15 + d1,
          left: -width * 0.1 - d2,
          filter: "blur(120px)",
          background: `radial-gradient(circle, ${currentTheme.meshColors[0]}40, transparent 70%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: width * 0.65,
          height: width * 0.65,
          borderRadius: "50%",
          bottom: -height * 0.15 - d1,
          right: -width * 0.1 + d2,
          filter: "blur(130px)",
          background: `radial-gradient(circle, ${currentTheme.meshColors[1]}35, transparent 70%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: width * 0.45,
          height: width * 0.45,
          borderRadius: "50%",
          top: height * 0.35 + d2,
          right: width * 0.2 - d1,
          filter: "blur(110px)",
          background: `radial-gradient(circle, ${currentTheme.meshColors[2]}25, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      {/* Layer 2: Main Content Window Container */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          padding: isPortrait ? "36px 16px" : "36px",
          zIndex: 10,
        }}
      >
        <div
          style={{
            width: containerWidth,
            maxWidth: "100%",
            borderRadius: "18px",
            background: currentTheme.windowBg,
            border: `1px solid ${currentTheme.windowBorder}`,
            boxShadow: `0 35px 70px -15px rgba(0, 0, 0, 0.75), 0 0 45px -10px ${currentTheme.accent}33`,
            backdropFilter: "blur(20px)",
            opacity: entranceOpacity * exitOpacity,
            transform: `translateY(${entranceTranslateY + breatheY}px) scale(${
              entranceScale * exitScale
            }) rotate(${breatheRotate}deg)`,
            transformOrigin: "center center",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Window Header */}
          <div
            style={{
              height: "46px",
              background: currentTheme.windowHeader,
              borderBottom: `1px solid ${currentTheme.windowBorder}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 18px",
              userSelect: "none",
            }}
          >
            {/* macOS Window Controls */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  background: "#ff5f56",
                  boxShadow: "0 0 6px rgba(255, 95, 86, 0.5)",
                }}
              />
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  background: "#ffbd2e",
                  boxShadow: "0 0 6px rgba(255, 189, 46, 0.5)",
                }}
              />
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  background: "#27c93f",
                  boxShadow: "0 0 6px rgba(39, 201, 63, 0.5)",
                }}
              />
            </div>

            {/* File Tab / Title */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: currentTheme.textColor,
                fontSize: "13px",
                fontWeight: 500,
                opacity: 0.9,
                background: "rgba(0, 0, 0, 0.25)",
                padding: "4px 14px",
                borderRadius: "6px",
                border: "1px solid rgba(255, 255, 255, 0.05)",
              }}
            >
              <span>📄</span>
              <span>{fileName}</span>
            </div>

            {/* Language Tag */}
            <div
              style={{
                fontSize: "11px",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: currentTheme.accent,
                fontWeight: 700,
                opacity: 0.9,
              }}
            >
              {language}
            </div>
          </div>

          {/* Code Body */}
          <div
            style={{
              padding: isPortrait ? "20px 18px" : "28px 32px",
              height: codeAreaHeight,
              overflow: "hidden",
              display: "flex",
              fontSize: `${fontSize}px`,
              lineHeight: 1.6,
            }}
          >
            {/* Line numbers */}
            {showLineNumbers && (
              <div
                style={{
                  paddingRight: "20px",
                  marginRight: "18px",
                  borderRight: `1px solid ${currentTheme.windowBorder}`,
                  userSelect: "none",
                  textAlign: "right",
                  color: currentTheme.tokenColors.comment,
                  minWidth: "30px",
                }}
              >
                {Array.from({ length: totalOriginalLines }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      opacity: i < lines.length ? 0.85 : 0.2,
                    }}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
            )}

            {/* Code Content */}
            <div
              style={{
                flex: 1,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                fontFamily: "inherit",
              }}
            >
              {tokens.map((token, idx) => {
                if (typeof token === "string") {
                  return <span key={idx}>{token}</span>;
                }
                const tokenColor =
                  currentTheme.tokenColors[
                    token.type as keyof typeof currentTheme.tokenColors
                  ] || currentTheme.textColor;
                return (
                  <span
                    key={idx}
                    style={{
                      color: tokenColor,
                      fontWeight:
                        token.type === "keyword" || token.type === "function"
                          ? 600
                          : 400,
                    }}
                  >
                    {token.content}
                  </span>
                );
              })}

              {/* Blinking Cursor */}
              {showCodeCursor && (
                <span
                  style={{
                    display: "inline-block",
                    width: "9px",
                    height: `${fontSize * 1.15}px`,
                    backgroundColor: currentTheme.accent,
                    marginLeft: "2px",
                    verticalAlign: "middle",
                    boxShadow: `0 0 8px ${currentTheme.accent}`,
                  }}
                />
              )}
            </div>
          </div>

          {/* Terminal / Code Execution Output Section */}
          {hasTerminal && (
            <div
              style={{
                borderTop: `1px solid ${currentTheme.windowBorder}`,
                background: "rgba(10, 13, 20, 0.95)",
                display: "flex",
                flexDirection: "column",
                opacity: terminalEntrance,
                transform: `translateY(${interpolate(terminalEntrance, [0, 1], [30, 0])}px)`,
                transition: "opacity 0.2s ease",
              }}
            >
              {/* Terminal Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 18px",
                  background: "rgba(0, 0, 0, 0.4)",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
                  fontSize: "11px",
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                  color: "#94a3b8",
                  textTransform: "uppercase",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ color: "#34d399" }}>▶</span>
                  <span>Terminal Execution</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: isCommandDone ? "#10b981" : "#f59e0b",
                      boxShadow: isCommandDone
                        ? "0 0 6px #10b981"
                        : "0 0 6px #f59e0b",
                    }}
                  />
                  <span style={{ fontSize: "10px", opacity: 0.8 }}>
                    {isCommandDone ? "Completed" : "Running..."}
                  </span>
                </div>
              </div>

              {/* Terminal Content */}
              <div
                style={{
                  padding: "14px 20px 18px",
                  fontSize: `${Math.max(14, fontSize - 4)}px`,
                  lineHeight: 1.5,
                  minHeight: "100px",
                  maxHeight: isPortrait ? "260px" : "180px",
                  overflow: "hidden",
                }}
              >
                {/* Command Line */}
                <div style={{ color: "#38bdf8", marginBottom: "8px", fontWeight: 600 }}>
                  <span>{visibleCommand}</span>
                  {!isCommandDone && (
                    <span
                      style={{
                        display: "inline-block",
                        width: "8px",
                        height: "14px",
                        backgroundColor: "#38bdf8",
                        marginLeft: "4px",
                        verticalAlign: "middle",
                      }}
                    />
                  )}
                </div>

                {/* Output Stream */}
                {frame >= outputStartFrame && (
                  <div
                    style={{
                      opacity: outputSpring,
                      transform: `translateY(${interpolate(outputSpring, [0, 1], [10, 0])}px)`,
                      color: "#4ade80",
                      whiteSpace: "pre-wrap",
                      fontFamily: "inherit",
                      textShadow: "0 0 10px rgba(74, 222, 128, 0.2)",
                    }}
                  >
                    {terminalOutput}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Window Footer / Author Branding */}
          {author && (
            <div
              style={{
                padding: "8px 20px",
                borderTop: `1px solid ${currentTheme.windowBorder}`,
                background: "rgba(0, 0, 0, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "11px",
                color: currentTheme.tokenColors.comment,
              }}
            >
              <span>{author}</span>
              <span style={{ opacity: 0.6 }}>Generated with AznixRemotion</span>
            </div>
          )}
        </div>
      </div>

      {/* Layer 5: Subtle Vignette & Grain */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
