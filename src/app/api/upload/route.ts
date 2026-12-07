import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { readAdminUpload } from "@/lib/upload-request";
import { UPLOAD_DIR } from "@/lib/uploads";

export async function POST(request: NextRequest) {
  const file = await readAdminUpload(request);
  if (file instanceof Response) return file;

  const bytes = Buffer.from(await file.arrayBuffer());
  // Only send known raster formats to sharp; uploaded SVG/HTML never reaches
  // the public directory. Derive the extension from the bytes, not the client.
  const prefix = bytes.toString("latin1", 0, 12);
  if (!prefix.startsWith("\xff\xd8\xff") &&
      !prefix.startsWith("\x89PNG\r\n\x1a\n") &&
      !/^GIF8[79]a/.test(prefix) &&
      !/^RIFF[\s\S]{4}WEBP/.test(prefix) &&
      prefix.slice(4, 8) !== "ftyp") {
    return NextResponse.json({ error: "Upload a JPEG, PNG, WebP, GIF or AVIF image." }, { status: 415 });
  }

  let extension: string;
  try {
    const { format, compression, width, height, pages = 1 } = await sharp(bytes, {
      limitInputPixels: 40_000_000,
    }).metadata();
    if (!width || !height || width * height * pages > 40_000_000) {
      return NextResponse.json({ error: "Image dimensions are too large or invalid." }, { status: 415 });
    }

    switch (format) {
      case "jpeg": extension = "jpg"; break;
      case "png":
      case "gif":
      case "webp": extension = format; break;
      case "heif":
        if (compression === "av1") {
          extension = "avif";
          break;
        }
        return NextResponse.json({ error: "Unsupported image format." }, { status: 415 });
      default:
        return NextResponse.json({ error: "Unsupported image format." }, { status: 415 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid image file." }, { status: 415 });
  }

  try {
    const filename = `${randomUUID()}.${extension}`;
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, filename), bytes, { flag: "wx" });
    return NextResponse.json({ url: `/uploads/${filename}`, success: true });
  } catch {
    console.error("CMS image upload failed.");
    return NextResponse.json({ error: "Failed to upload file." }, { status: 500 });
  }
}
