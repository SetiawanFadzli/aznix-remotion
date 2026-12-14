import { transform } from "sucrase";
import * as React from "react";
import * as Remotion from "remotion";
import * as Three from "three";
import * as RemotionThree from "@remotion/three";
import * as ReactThreeFiber from "@react-three/fiber";

export interface TranspileResult {
  component: React.ComponentType<any> | null;
  defaultProps?: Record<string, any>;
  durationInFrames?: number;
  fps?: number;
  error: string | null;
}

export function transpileRemotionCode(code: string): TranspileResult {
  try {
    if (!code || !code.trim()) {
      return { component: null, error: "Kode tidak boleh kosong." };
    }

    // Transpile TSX/JSX to CommonJS JS using sucrase
    const transpiled = transform(code, {
      transforms: ["typescript", "jsx", "imports"],
      jsxRuntime: "classic",
    }).code;

    const exportsObj: Record<string, any> = {};

    let registeredComp: any = null;
    let registeredProps: any = null;
    let registeredDuration: number | undefined = undefined;
    let registeredFps: number | undefined = undefined;

    // Safe Easing proxy (aliases Easing.sine -> Easing.sin and guards undefined easing fns)
    const safeEasing = Remotion.Easing
      ? new Proxy(Remotion.Easing, {
          get(target: any, prop: string | symbol) {
            if (prop === "sine") return target.sin;
            if (prop === "inOut" || prop === "in" || prop === "out") {
              return (fn: any) =>
                target[prop](typeof fn === "function" ? fn : target.linear);
            }
            return target[prop];
          },
        })
      : Remotion.Easing;

    // Safe interpolate wrapper: auto-normalizes reversed [high, low] inputRange
    const safeInterpolate = (
      input: number,
      inputRange: readonly number[],
      outputRange: readonly number[],
      options?: any
    ) => {
      if (
        Array.isArray(inputRange) &&
        Array.isArray(outputRange) &&
        inputRange.length === 2 &&
        outputRange.length === 2 &&
        inputRange[0] > inputRange[1]
      ) {
        const swappedOpts = options
          ? {
              ...options,
              extrapolateLeft: options.extrapolateRight ?? options.extrapolateLeft,
              extrapolateRight: options.extrapolateLeft ?? options.extrapolateRight,
            }
          : options;
        return Remotion.interpolate(
          input,
          [inputRange[1], inputRange[0]],
          [outputRange[1], outputRange[0]],
          swappedOpts
        );
      }
      return Remotion.interpolate(input, inputRange, outputRange, options);
    };

    // Custom remotion shim to intercept registerRoot and Composition
    const customRemotion = {
      ...Remotion,
      Easing: safeEasing,
      interpolate: safeInterpolate,
      Composition: (props: any) => {
        if (props && props.component) {
          registeredComp = props.component;
          if (props.defaultProps) registeredProps = props.defaultProps;
          if (props.durationInFrames) registeredDuration = props.durationInFrames;
          if (props.fps) registeredFps = props.fps;
        }
        return { type: "Composition", props };
      },
      registerRoot: (rootFn: any) => {
        try {
          const res = typeof rootFn === "function" ? rootFn() : rootFn;
          if (res && res.props && res.props.component) {
            registeredComp = res.props.component;
            if (res.props.defaultProps) registeredProps = res.props.defaultProps;
            if (res.props.durationInFrames) registeredDuration = res.props.durationInFrames;
            if (res.props.fps) registeredFps = res.props.fps;
          }
        } catch {}
      },
    };

    const customRequire = (name: string) => {
      if (name === "react") return React;
      if (name === "remotion") return customRemotion;
      if (name === "three") return Three;
      if (name === "@remotion/three") return RemotionThree;
      if (name === "@react-three/fiber") return ReactThreeFiber;
      if (name === "react/jsx-runtime" || name === "react/jsx-dev-runtime") {
        return {
          jsx: React.createElement,
          jsxs: React.createElement,
          Fragment: React.Fragment,
        };
      }
      throw new Error(
        `Modul '${name}' belum didukung di live preview browser.`
      );
    };

    // Safely evaluate in a function scope
    const fn = new Function("exports", "require", "React", transpiled);
    fn(exportsObj, customRequire, React);

    // 1. If registered via registerRoot or Composition
    let TargetComponent = registeredComp;
    let defaultPropsToApply = registeredProps || exportsObj.defaultProps || {};

    // 2. Look for default export directly (NEVER call def() as a function to avoid hook leakage)
    if (!TargetComponent && exportsObj.default) {
      TargetComponent = exportsObj.default;
    }

    // 4. Look for named React component exports starting with an uppercase letter
    if (!TargetComponent) {
      const candidateKeys = Object.keys(exportsObj).filter((key) => {
        // React component names MUST start with an uppercase letter
        if (!/^[A-Z]/.test(key)) return false;
        const val = exportsObj[key];
        return (
          typeof val === "function" ||
          (typeof val === "object" && val !== null && "$$typeof" in val)
        );
      });

      if (candidateKeys.length > 0) {
        // If there's a key named Market, Main, Video, Animation, App, use it
        const preferred = candidateKeys.find((k) =>
          /^(Market|Main|Video|Animation|App|HighwayDrive|IndonesianFlag)/i.test(k)
        );
        // Otherwise take the LAST candidate (in typical JSX/TSX, parent/container is at bottom)
        const chosenKey = preferred || candidateKeys[candidateKeys.length - 1];
        TargetComponent = exportsObj[chosenKey];
      }
    }

    if (!TargetComponent) {
      return {
        component: null,
        error:
          "Komponen React tidak ditemukan. Pastikan Anda meng-export komponen dengan awalan huruf kapital (contoh: export const MyVideo = () => { ... } atau export default MyVideo;)",
      };
    }

    // Wrap component to safely merge defaultProps and protect against undefined props
    const WrappedComponent: React.FC<any> = (props: any) => {
      const safeFallbacks = {
        seed: 7,
        palette: "aurora",
        layout: "spiral",
        shape: "octa",
        count: 700,
        showCharacters: true,
        density: 1,
        dragon: true,
      };
      const mergedProps = {
        ...safeFallbacks,
        ...defaultPropsToApply,
        ...props,
      };
      return React.createElement(TargetComponent, mergedProps);
    };

    return {
      component: WrappedComponent,
      defaultProps: defaultPropsToApply,
      durationInFrames: registeredDuration,
      fps: registeredFps,
      error: null,
    };
  } catch (err: any) {
    return {
      component: null,
      error: err?.message || "Terjadi kesalahan saat meng-compile kode.",
    };
  }
}
