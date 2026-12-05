import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { prisma } from "@/lib/prisma";
import { getHeroUpload } from "@/lib/home-hero";

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  if (process.env.HOME_HERO_OPTIMIZATION !== "1") return new Response(null, { status: 404 });

  const { filename } = await params;
  const source = `/uploads/${filename}`;
  const filePath = await getHeroUpload(source);
  if (!filePath) return new Response(null, { status: 404 });

  const settings = await prisma.homeSettings.findUnique({ where: { id: "default" }, select: { heroImage: true } });
  if (settings?.heroImage !== source) return new Response(null, { status: 404 });

  // Next detects and validates the image format from the bytes. Do not render raw uploads inline here.
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>;
  return new Response(stream, { headers: {
    "Content-Type": "application/octet-stream",
    "Content-Disposition": "attachment",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  } });
}
