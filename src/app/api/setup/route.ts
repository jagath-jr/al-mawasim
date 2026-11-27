import { NextResponse } from "next/server";

// Retired bootstrap endpoint: public GET requests must never create accounts.
// Admin sign-in is configured through the host's existing environment settings.
export function GET() {
  return NextResponse.json({ message: "Not found" }, { status: 404 });
}
