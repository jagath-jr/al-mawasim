import PageSeo, { BreadcrumbTrail } from "@/components/public/PageSeo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/gallery");

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSeo path="/gallery" />
      {children}
      <BreadcrumbTrail path="/gallery" />
    </>
  );
}
