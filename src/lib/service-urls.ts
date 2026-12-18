const servicesPath = "/services";

type PublishedService = {
  id: string;
  sectionId: string;
  legacyPaths: readonly string[];
};

// Match immutable CMS record IDs, never display titles. Unmapped CMS records
// keep their UUID anchors until explicitly assigned a public identifier.
const publishedServices: readonly PublishedService[] = [
  { id: "35885d8f-3ea8-480d-b338-a640b3e2939f", sectionId: "curtains-blinds", legacyPaths: ["curtains-blinds", "curtains", "blinds"] },
  { id: "9a4d0df1-26e4-4adf-941f-14f4789bae08", sectionId: "furniture-upholstery", legacyPaths: ["upholstery"] },
  { id: "f3f5b38d-cecf-410d-bc19-8150eb3a3d12", sectionId: "spc-laminate-lvt-flooring", legacyPaths: ["flooring"] },
  { id: "95aa293b-0fe3-470d-be24-c97c87ee455a", sectionId: "wallpaper-wall-finishes", legacyPaths: ["wall-finishes"] },
  { id: "0ba71b38-07a7-4f9d-b7c7-dd3bc7c354cf", sectionId: "carpets-rugs", legacyPaths: [] },
  { id: "79f5ca64-2104-4d41-a1cd-d6572c3d6e87", sectionId: "storage-interior-solutions", legacyPaths: [] },
  { id: "d1de62cf-caff-4d3e-b3d8-3587e3df9260", sectionId: "custom-door-curtains", legacyPaths: [] },
  { id: "14914830-0167-42b8-9ee5-e538f6715ce8", sectionId: "premium-custom-curtains", legacyPaths: ["premium-custom-curtains"] },
];

const sectionIdsByServiceId = new Map<string, string>();
const sectionIds = new Set<string>();
const legacyPaths = new Set<string>();

// Fail the build on a conflicting registry edit rather than shipping links
// that can land on the wrong section. Named IDs may not resemble UUIDs.
for (const service of publishedServices) {
  if (sectionIdsByServiceId.has(service.id) || sectionIds.has(service.sectionId) ||
      !/^[a-z]+(?:-[a-z]+)*$/.test(service.sectionId)) {
    throw new Error(`Invalid or duplicate public service identifier: ${service.sectionId}`);
  }
  sectionIdsByServiceId.set(service.id, service.sectionId);
  sectionIds.add(service.sectionId);
  for (const path of service.legacyPaths) {
    if (legacyPaths.has(path)) throw new Error(`Duplicate legacy service path: ${path}`);
    legacyPaths.add(path);
  }
}

export function getServiceSectionId(serviceId: string) {
  return sectionIdsByServiceId.get(serviceId) ?? serviceId;
}

export function getServiceHref(serviceId: string) {
  return `${servicesPath}#${encodeURIComponent(getServiceSectionId(serviceId))}`;
}

export function getLegacyServiceRedirects() {
  return publishedServices.flatMap(({ id, legacyPaths }) => legacyPaths.map((path) => ({
    source: `${servicesPath}/${path}`,
    destination: getServiceHref(id),
    permanent: true,
  })));
}
