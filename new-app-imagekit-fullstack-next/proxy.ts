/*import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  const isAuthPage =
    req.nextUrl.pathname.startsWith("/login") ||
    req.nextUrl.pathname.startsWith("/signup");

  const isDashboard = req.nextUrl.pathname.startsWith("/dashboard");

  // If user is not logged in and trying to access dashboard
  if (!token && isDashboard) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // If user is logged in and trying to access login/signup
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

*/
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;

    const isAuthPage =
      req.nextUrl.pathname.startsWith("/login") ||
      req.nextUrl.pathname.startsWith("/signup");

    const isDashboard = req.nextUrl.pathname.startsWith("/dashboard");

    if (!token && isDashboard) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (token && isAuthPage) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        const path = req.nextUrl.pathname;

        // ✅ allow login & signup always
        if (path.startsWith("/login") || path.startsWith("/signup") ||path.startsWith('/api/auth') || path.startsWith('/api/videos') ) {
          return true;
        }

        // ✅ protect dashboard
        if (path.startsWith("/dashboard")) {
          return !!token;
        }

        return true;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);