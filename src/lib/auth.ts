import "server-only";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export const adminSessionCookie = "admin_session";

function sessionKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret?.trim()) throw new Error("JWT_SECRET is not configured.");
  return new TextEncoder().encode(secret);
}

export async function encrypt(payload: JWTPayload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h") // Session lasts for 24 hours
    .sign(sessionKey());
}

export async function decrypt(input: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(input, sessionKey(), {
      algorithms: ["HS256"],
      requiredClaims: ["exp"],
    });
    return payload;
  } catch {
    return null;
  }
}

export async function getAdminStatus(token: string | undefined): Promise<200 | 401 | 403> {
  const session = token ? await decrypt(token) : null;
  if (!session) return 401;
  return session.user === "admin" ? 200 : 403;
}
