import { lstat } from "node:fs/promises";
import { getUploadedFilePath } from "@/lib/uploads";
import { bundledHero, heroSourcePath, imageOptimizationPilotPaths, maxHeroBytes } from "@/lib/image-optimization-pilot";

export async function getHeroUpload(source: string) {
  const filePath = getUploadedFilePath(source);
  if (!filePath || !/\.(?:webp|png|jpe?g)$/i.test(source)) return null;

  const file = await lstat(filePath).catch(() => null);
  if (!file?.isFile() || file.size === 0 || file.size > maxHeroBytes) return null;

  return filePath;
}

export async function getOptimizedHeroSource(source: string) {
  if (process.env.HOME_HERO_OPTIMIZATION === "1") {
    if (source === bundledHero) return source;
    if (await getHeroUpload(source)) return `${heroSourcePath}/${source.slice("/uploads/".length)}`;
  } else if (process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_IMAGE_OPTIMIZATION_PILOT === "1" && imageOptimizationPilotPaths.includes(source)) {
    return source;
  }

  return null;
}
