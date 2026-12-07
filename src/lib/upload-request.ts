import { NextResponse, type NextRequest } from "next/server";
import { adminSessionCookie, getAdminStatus } from "@/lib/auth";

function uploadError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

const maxRequestBytes = 20 * 1024 * 1024;

export async function readAdminUpload(request: NextRequest) {
  const status = await getAdminStatus(request.cookies.get(adminSessionCookie)?.value);
  if (status === 401) return uploadError("Authentication required.", 401);
  if (status === 403) return uploadError("Administrator access required.", 403);

  // The CMS sends same-origin multipart POSTs. Do not accept cross-site forms,
  // including same-site requests from a different subdomain.
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  const protocol = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.slice(0, -1);
  if ((protocol !== "http" && protocol !== "https") ||
      origin !== `${protocol}://${host}` ||
      (fetchSite !== null && fetchSite !== "same-origin")) {
    return uploadError("Upload origin is not allowed.", 403);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data\s*;/i.test(contentType) || !request.body) {
    return uploadError("Expected a multipart file upload.", 400);
  }

  // Match the existing production ingress limit for the whole multipart body,
  // including requests with a missing or misleading Content-Length.
  if (Number(request.headers.get("content-length")) > maxRequestBytes) {
    return uploadError("Upload is too large.", 413);
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxRequestBytes) {
        void reader.cancel().catch(() => {});
        return uploadError("Upload is too large.", 413);
      }
      chunks.push(value);
    }
    const form = await new Response(Buffer.concat(chunks, size), {
      headers: { "content-type": contentType },
    }).formData();
    const files = form.getAll("file");
    const file = files[0];
    if (files.length !== 1 || !(file instanceof File) || file.size === 0) {
      return uploadError("Send one non-empty file.", 400);
    }
    return file;
  } catch {
    return uploadError("Invalid multipart upload.", 400);
  } finally {
    reader.releaseLock();
  }
}
