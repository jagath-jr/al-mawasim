import PageSeo, { BreadcrumbTrail } from "@/components/public/PageSeo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/contact");

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSeo path="/contact" />
      {children}
      <BreadcrumbTrail path="/contact" />
    </>
  );
}
