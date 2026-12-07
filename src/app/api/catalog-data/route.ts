import { NextResponse, type NextRequest } from "next/server";
import { adminSessionCookie, getAdminStatus } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// The CMS edit form uses this lookup. The public catalog has its own read path.
export async function GET(request: NextRequest) {
  const status = await getAdminStatus(request.cookies.get(adminSessionCookie)?.value);
  if (status !== 200) {
    return NextResponse.json({
      error: status === 401 ? "Authentication required." : "Administrator access required.",
    }, { status });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "No ID provided" }, { status: 400 });

  const catalog = await prisma.catalog.findUnique({ where: { id } });
  return NextResponse.json(catalog);
}
