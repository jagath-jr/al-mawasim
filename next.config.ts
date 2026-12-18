import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import { getLegacyServiceRedirects } from "./src/lib/service-urls";
import {
  bundledHero,
  heroSourcePath,
  imageOptimizationPilotPaths,
  maxHeroBytes,
} from "./src/lib/image-optimization-pilot";

const nextConfig = (phase: string): NextConfig => {
  const rolloutEnabled = process.env.HOME_HERO_OPTIMIZATION === "1";
  const pilotEnabled = phase === PHASE_DEVELOPMENT_SERVER &&
    process.env.NEXT_PUBLIC_IMAGE_OPTIMIZATION_PILOT === "1";

  return {
    async redirects() {
      return [{
        source: "/:path*",
        has: [{ type: "host", value: "www.almawasim.ae" }],
        destination: "https://almawasim.ae/:path*",
        permanent: true,
      }, ...getLegacyServiceRedirects()];
    },
    images: {
      // The image component's global option is compiled into the bundle. Keep
      // it capable of optimization; only the hero opts in at runtime.
      unoptimized: phase !== PHASE_PRODUCTION_BUILD && !rolloutEnabled && !pilotEnabled,
      localPatterns: (rolloutEnabled ? [bundledHero, `${heroSourcePath}/*`] : imageOptimizationPilotPaths)
        .map((pathname) => ({ pathname, search: "" })),
      remotePatterns: [],
      maximumRedirects: 0,
      maximumResponseBody: maxHeroBytes,
      maximumDiskCacheSize: 64 * 1024 * 1024,
      minimumCacheTTL: 3600,
    },
    experimental: { imgOptConcurrency: 1, imgOptMaxInputPixels: 24_000_000 },
  };
};

export default nextConfig;
