import { prisma } from "@/lib/prisma";
import ProjectsClient from "./ProjectsClient";
import JsonLd from "@/components/public/JsonLd";
import { absoluteUrl, BUSINESS_ID, itemList } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await prisma.clientProject.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  return <>
    <JsonLd data={itemList("/projects", projects.map((project) => ({
      "@type": "CreativeWork",
      "@id": absoluteUrl(`/projects#project-${project.id}`),
      url: absoluteUrl(`/projects#project-${project.id}`),
      name: project.title,
      image: absoluteUrl(project.image),
      contentLocation: { "@type": "Place", name: project.location },
      creator: { "@id": BUSINESS_ID },
    })))} />
    <ProjectsClient projects={projects} />
  </>;
}
