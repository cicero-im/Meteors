import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // typescript: {
  //   ignoreBuildErrors: true,
  // },
  turbopack: {
    root: __dirname, // or absolute path if monorepo
  },
};

export default nextConfig;
