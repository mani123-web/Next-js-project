import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/documents/:path*",
    "/folders/:path*",
    "/search/:path*",
    "/upload/:path*",
    "/ai/:path*",
  ],
};

