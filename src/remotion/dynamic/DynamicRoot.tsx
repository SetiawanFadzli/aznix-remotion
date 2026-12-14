import React, { useMemo } from "react";
import { Composition } from "remotion";
import { transpileRemotionCode } from "../../lib/transpileRemotion";

export interface DynamicEvaluatorProps extends Record<string, unknown> {
  code: string;
}

export const DynamicEvaluator: React.FC<DynamicEvaluatorProps> = ({ code }) => {
  const { component: Component, error } = useMemo(() => {
    return transpileRemotionCode(code);
  }, [code]);

  if (error) {
    return (
      <div
        style={{
          color: "#f87171",
          backgroundColor: "#18181b",
          padding: 30,
          fontFamily: "monospace",
          fontSize: 18,
        }}
      >
        Compile Error: {error}
      </div>
    );
  }

  if (!Component) {
    return (
      <div
        style={{
          color: "#ffffff",
          backgroundColor: "#18181b",
          padding: 30,
          fontFamily: "monospace",
          fontSize: 18,
        }}
      >
        Komponen tidak ditemukan.
      </div>
    );
  }

  return <Component />;
};

export const DynamicRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DynamicVideo-Landscape"
        component={DynamicEvaluator}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ code: "" }}
      />
      <Composition
        id="DynamicVideo-Landscape-720p"
        component={DynamicEvaluator}
        durationInFrames={180}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{ code: "" }}
      />
      <Composition
        id="DynamicVideo-Portrait"
        component={DynamicEvaluator}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ code: "" }}
      />
      <Composition
        id="DynamicVideo-Portrait-720p"
        component={DynamicEvaluator}
        durationInFrames={180}
        fps={30}
        width={720}
        height={1280}
        defaultProps={{ code: "" }}
      />
      <Composition
        id="DynamicVideo-Square"
        component={DynamicEvaluator}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{ code: "" }}
      />
      <Composition
        id="DynamicVideo-Square-720p"
        component={DynamicEvaluator}
        durationInFrames={180}
        fps={30}
        width={720}
        height={720}
        defaultProps={{ code: "" }}
      />
      <Composition
        id="DynamicVideo-Landscape-4K"
        component={DynamicEvaluator}
        durationInFrames={180}
        fps={30}
        width={3840}
        height={2160}
        defaultProps={{ code: "" }}
      />
      <Composition
        id="DynamicVideo-Portrait-4K"
        component={DynamicEvaluator}
        durationInFrames={180}
        fps={30}
        width={2160}
        height={3840}
        defaultProps={{ code: "" }}
      />
      <Composition
        id="DynamicVideo-Square-4K"
        component={DynamicEvaluator}
        durationInFrames={180}
        fps={30}
        width={2160}
        height={2160}
        defaultProps={{ code: "" }}
      />
    </>
  );
};
