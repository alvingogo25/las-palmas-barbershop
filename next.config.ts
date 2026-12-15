import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const repoBasePath = "/las-palmas-barbershop";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  ...(isGitHubPages
    ? {
        output: "export",
        trailingSlash: true,
        basePath: repoBasePath,
        env: {
          NEXT_PUBLIC_BASE_PATH: repoBasePath,
          NEXT_PUBLIC_STATIC_DEMO: "true",
        },
      }
    : {}),
};

export default nextConfig;
