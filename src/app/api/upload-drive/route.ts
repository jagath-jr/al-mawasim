import { Readable } from "node:stream";
import { NextResponse, type NextRequest } from "next/server";
import { google } from "googleapis";
import { readAdminUpload } from "@/lib/upload-request";

export async function POST(request: NextRequest) {
  const file = await readAdminUpload(request);
  if (file instanceof Response) return file;

  const bytes = Buffer.from(await file.arrayBuffer());
  const header = bytes.toString("latin1", 0, 8);
  const trailer = bytes.toString("latin1", Math.max(0, bytes.length - 1024));
  if (!/^%PDF-[12]\.\d$/.test(header) || !/%%EOF[\x00\t\n\f\r ]*$/.test(trailer)) {
    return NextResponse.json({ error: "Upload a valid PDF catalog." }, { status: 415 });
  }

  const folder = process.env.GOOGLE_DRIVE_FOLDER_ID?.trim();
  if (!folder) {
    console.error("CMS catalog upload folder is not configured.");
    return NextResponse.json({ error: "Catalog uploads are unavailable." }, { status: 503 });
  }

  const stem = file.name.replace(/\.pdf$/i, "").replace(/[^a-zA-Z0-9 ._-]/g, "")
    .replace(/^[. ]+|[. ]+$/g, "").slice(0, 120) || "catalog";

  try {
    const oauth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI,
    );
    oauth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
    const drive = google.drive({ version: "v3", auth: oauth });
    const { data } = await drive.files.create({
      requestBody: { name: `${stem}.pdf`, parents: [folder] },
      media: { mimeType: "application/pdf", body: Readable.from([bytes]) },
      fields: "id, webViewLink",
    });

    if (!data.id) throw new Error("Drive did not return a file ID.");
    try {
      await drive.permissions.create({
        fileId: data.id,
        requestBody: { role: "reader", type: "anyone" },
      });
    } catch {
      // Preserve the existing fallback for folders that apply shared access.
      console.error("CMS catalog public permission could not be applied.");
    }

    return NextResponse.json({
      success: true,
      url: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`,
      fileId: data.id,
    });
  } catch {
    console.error("CMS catalog upload failed.");
    return NextResponse.json({ error: "Failed to upload file to Drive." }, { status: 500 });
  }
}
