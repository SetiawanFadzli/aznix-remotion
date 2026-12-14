import { Easing } from "remotion";

export interface CodeTheme {
  name: string;
  id: string;
  background: string;
  windowBg: string;
  windowBorder: string;
  windowHeader: string;
  textColor: string;
  accent: string;
  meshColors: [string, string, string];
  tokenColors: {
    comment: string;
    keyword: string;
    string: string;
    function: string;
    number: string;
    operator: string;
    punctuation: string;
    variable: string;
    boolean: string;
    property: string;
  };
}

export const codeThemes: Record<string, CodeTheme> = {
  oneDark: {
    name: "One Dark Pro",
    id: "oneDark",
    background: "#0d1117",
    windowBg: "rgba(24, 26, 32, 0.85)",
    windowBorder: "rgba(255, 255, 255, 0.12)",
    windowHeader: "rgba(33, 37, 43, 0.95)",
    textColor: "#abb2bf",
    accent: "#61afef",
    meshColors: ["#61afef", "#c678dd", "#98c379"],
    tokenColors: {
      comment: "#5c6370",
      keyword: "#c678dd",
      string: "#98c379",
      function: "#61afef",
      number: "#d19a66",
      operator: "#56b6c2",
      punctuation: "#abb2bf",
      variable: "#e06c75",
      boolean: "#d19a66",
      property: "#e06c75",
    },
  },
  dracula: {
    name: "Dracula Purple",
    id: "dracula",
    background: "#120f1d",
    windowBg: "rgba(40, 42, 54, 0.9)",
    windowBorder: "rgba(189, 147, 249, 0.25)",
    windowHeader: "rgba(33, 34, 44, 0.95)",
    textColor: "#f8f8f2",
    accent: "#bd93f9",
    meshColors: ["#bd93f9", "#ff79c6", "#50fa7b"],
    tokenColors: {
      comment: "#6272a4",
      keyword: "#ff79c6",
      string: "#f1fa8c",
      function: "#50fa7b",
      number: "#bd93f9",
      operator: "#ff79c6",
      punctuation: "#f8f8f2",
      variable: "#8be9fd",
      boolean: "#bd93f9",
      property: "#ffb86c",
    },
  },
  synthwave: {
    name: "Synthwave '84",
    id: "synthwave",
    background: "#180d29",
    windowBg: "rgba(38, 20, 60, 0.9)",
    windowBorder: "rgba(255, 126, 219, 0.35)",
    windowHeader: "rgba(49, 27, 77, 0.95)",
    textColor: "#f92aad",
    accent: "#00ffff",
    meshColors: ["#ff007f", "#7928ca", "#00f0ff"],
    tokenColors: {
      comment: "#614d85",
      keyword: "#fed859",
      string: "#ff7edb",
      function: "#36f9f6",
      number: "#fe4450",
      operator: "#f92aad",
      punctuation: "#f8f8f2",
      variable: "#00ffff",
      boolean: "#f97e72",
      property: "#f92aad",
    },
  },
  cyberpunk: {
    name: "Cyberpunk Neon",
    id: "cyberpunk",
    background: "#080c14",
    windowBg: "rgba(11, 19, 43, 0.92)",
    windowBorder: "rgba(0, 240, 255, 0.3)",
    windowHeader: "rgba(15, 23, 42, 0.95)",
    textColor: "#e2e8f0",
    accent: "#00f0ff",
    meshColors: ["#00f0ff", "#ff0055", "#ffe600"],
    tokenColors: {
      comment: "#475569",
      keyword: "#00f0ff",
      string: "#ffe600",
      function: "#ff0055",
      number: "#ff7b00",
      operator: "#00f0ff",
      punctuation: "#94a3b8",
      variable: "#38bdf8",
      boolean: "#f43f5e",
      property: "#a855f7",
    },
  },
};

export const motionTheme = {
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;
