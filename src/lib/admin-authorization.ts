import "server-only";
import { cookies } from "next/headers";
import { adminSessionCookie, getAdminStatus } from "@/lib/auth";

export async function requireAdmin(): Promise<void> {
  const status = await getAdminStatus((await cookies()).get(adminSessionCookie)?.value);
  if (status === 401) throw new Error("Authentication required.");
  if (status === 403) throw new Error("Administrator access required.");
}
