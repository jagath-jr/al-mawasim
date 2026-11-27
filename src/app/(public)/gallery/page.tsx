import { prisma } from "@/lib/prisma";
import GalleryClient from "./GalleryClient";
import JsonLd from "@/components/public/JsonLd";
import { absoluteUrl, itemList } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  // Fetch only published images, ordered by our NEW custom order field!
  const images = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: { order: "asc" }, // <-- THIS IS THE MAGIC LINE
  });

  return <>
    <JsonLd data={itemList("/gallery", images.map((image) => ({
      "@type": "ImageObject",
      "@id": absoluteUrl(`/gallery#gallery-${image.id}`),
      url: absoluteUrl(`/gallery#gallery-${image.id}`),
      name: image.title,
      caption: image.title,
      contentUrl: absoluteUrl(image.imageUrl),
    })))} />
    <GalleryClient images={images} />
  </>;
}
