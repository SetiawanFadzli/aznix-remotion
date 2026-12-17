const isStandaloneApk = process.env.STANDALONE_APK === "true";

/** @type {import('next').NextConfig} */
const nextConfig = isStandaloneApk
  ? {
      output: "export",
      images: { unoptimized: true },
      distDir: ".next-apk",
    }
  : {
      serverExternalPackages: ["@remotion/bundler", "@remotion/renderer"],
      turbopack: {},
    };

export default nextConfig;
