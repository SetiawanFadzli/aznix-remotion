import React from "react";
import { Composition } from "remotion";
import { CodeComposition, CodeCompositionProps } from "./CodeComposition";
import { calculateDurationInFrames } from "./timing";

export { calculateDurationInFrames };

const defaultCode = `// Fibonacci Generator in TypeScript
function* fibonacci(limit: number): Generator<number> {
  let [prev, curr] = [0, 1];
  while (curr <= limit) {
    yield curr;
    [prev, curr] = [curr, prev + curr];
  }
}

// Generate sequence up to 100
for (const n of fibonacci(100)) {
  console.log("Fibonacci:", n);
}`;

export const defaultProps: CodeCompositionProps = {
  code: defaultCode,
  language: "typescript",
  fileName: "fibonacci.ts",
  themeId: "oneDark",
  author: "@developer",
  fontSize: 20,
  typingSpeed: 2.2,
  showLineNumbers: true,
  showTerminal: true,
  terminalCommand: "$ npx tsx fibonacci.ts",
  terminalOutput: `Fibonacci: 1
Fibonacci: 2
Fibonacci: 3
Fibonacci: 5
Fibonacci: 8
Fibonacci: 13
Fibonacci: 21
Fibonacci: 34
Fibonacci: 55
Fibonacci: 89`,
};

export const RemotionRoot: React.FC = () => {
  const duration = calculateDurationInFrames(defaultCode.length, 2.2, 30, true);

  return (
    <>
      <Composition
        id="CodeVideo-Landscape"
        component={CodeComposition}
        durationInFrames={duration}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={defaultProps}
      />
      <Composition
        id="CodeVideo-Portrait"
        component={CodeComposition}
        durationInFrames={duration}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultProps}
      />
      <Composition
        id="CodeVideo-Square"
        component={CodeComposition}
        durationInFrames={duration}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={defaultProps}
      />
    </>
  );
};
