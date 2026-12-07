"use server";

import { requireAdmin } from "@/lib/admin-authorization";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { deleteUploadedFile } from "@/lib/uploads";

async function deleteImageFile(imageUrl: string | null) {
  try {
    await deleteUploadedFile(imageUrl);
  } catch {
    console.error("CMS media cleanup failed.");
  }
}

export async function getAboutSettings() {
  await requireAdmin();
  return prisma.aboutSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
}

export async function updateAboutSettings(data: Record<string, unknown>) {
  await requireAdmin();
  const existing = await prisma.aboutSettings.findUnique({ where: { id: "default" } });

  if (existing) {
    if (existing.heroImage !== data.heroImage) await deleteImageFile(existing.heroImage);
    if (existing.gridImage1 !== data.gridImage1) await deleteImageFile(existing.gridImage1);
    if (existing.gridImage2 !== data.gridImage2) await deleteImageFile(existing.gridImage2);
    if (existing.servicesImage !== data.servicesImage) await deleteImageFile(existing.servicesImage);
  }

  await prisma.aboutSettings.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });

  revalidatePath("/about");
  revalidatePath("/admin/about");
}