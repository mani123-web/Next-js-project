import { NextResponse, NextRequest } from "next/server";
export async function proxy(request: NextRequest) {
  const session = request.cookies.get("auth_session");
  const protectedUrl = request.nextUrl.pathname.startsWith("/dashboard");
  if (!session  && protectedUrl) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.next();
}
