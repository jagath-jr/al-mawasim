export const bundledHero = "/herobg-img.webp";
export const heroSourcePath = "/api/hero-image";
export const maxHeroBytes = 12 * 1024 * 1024;
const uploadedHero = process.env.NEXT_PUBLIC_IMAGE_OPTIMIZATION_PILOT_UPLOAD;

// Only opt in an individual raster upload, never the entire uploads directory.
export const imageOptimizationPilotPaths = [bundledHero];
if (uploadedHero && /^\/uploads\/[a-z0-9._-]+\.(webp|jpe?g|png)$/i.test(uploadedHero)) {
  imageOptimizationPilotPaths.push(uploadedHero);
}
