import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminIdentity } from "../../../../lib/admin/auth";

function destination(request: Request) {
  const value = new URL(request.url).searchParams.get("redirect") || "/";
  return value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/api/") && !value.startsWith("/admin") ? value : "/";
}

export async function GET(request: Request) {
  if (!await getAdminIdentity()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  (await draftMode()).enable();
  return NextResponse.redirect(new URL(destination(request), request.url));
}
