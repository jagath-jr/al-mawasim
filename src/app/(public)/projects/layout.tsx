import PageSeo, { BreadcrumbTrail } from "@/components/public/PageSeo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/projects");

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSeo path="/projects" />
      {children}
      <BreadcrumbTrail path="/projects" />
    </>
  );
}
