import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminIdentity } from "../../../../../lib/admin/auth";

export async function GET(request: Request) {
  if (!await getAdminIdentity()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  (await draftMode()).disable();
  const value = new URL(request.url).searchParams.get("redirect") || "/";
  const destination = value.startsWith("/") && !value.startsWith("//") ? value : "/";
  return NextResponse.redirect(new URL(destination, request.url));
}
