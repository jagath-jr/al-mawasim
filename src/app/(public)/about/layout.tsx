import PageSeo, { BreadcrumbTrail } from "@/components/public/PageSeo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/about");

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSeo path="/about" />
      {children}
      <BreadcrumbTrail path="/about" />
    </>
  );
}
