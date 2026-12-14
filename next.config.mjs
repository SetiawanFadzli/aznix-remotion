/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["@remotion/bundler", "@remotion/renderer"],
  turbopack: {},
};

export default nextConfig;
