import { NextResponse } from "next/server";

// Legacy credential bootstrap is retired. Normal catalog operations use the
// configured server-side refresh token and never invoke this route.
export function GET() {
  return NextResponse.json({ message: "Not found" }, {
    status: 404,
    headers: { "Cache-Control": "no-store" },
  });
}
