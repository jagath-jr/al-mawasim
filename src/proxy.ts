import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { adminSessionCookie, getAdminStatus } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin") &&
      await getAdminStatus(request.cookies.get(adminSessionCookie)?.value) !== 200) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

// Host normalization runs in next.config.ts before this admin-only proxy.
export const config = {
  matcher: ["/admin/:path*"],
};
