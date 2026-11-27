
import type { MetadataRoute } from "next";
import { absoluteUrl, publicPages, type PublicPath } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  // No synthetic lastModified values: the current time is not a content edit.
  // Include only canonical, indexable public pages, never login or admin URLs.
  return (Object.keys(publicPages) as PublicPath[]).map((path) => ({
    url: absoluteUrl(path),
  }));
}
