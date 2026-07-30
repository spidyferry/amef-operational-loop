import { NextRequest, NextResponse } from "next/server";
// import { getSessionCookieName } from "@/modules/identity/application/session";
const SESSION_COOKIE_NAME =
  process.env.SESSION_COOKIE_NAME ?? "parkease_session";

const AUTH_REQUIRED_PREFIXES = [
  "/admin",
  "/contribute",
  "/officer",
  "/research",
];
const AUTH_PATHS = ["/login", "/unauthorized"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // const cookieName = getSessionCookieName();
  const cookieName = SESSION_COOKIE_NAME;
  const hasSession = req.cookies.has(cookieName);

  // Protect authenticated route groups
  if (AUTH_REQUIRED_PREFIXES.some((p) => pathname.startsWith(p))) {
    if (!hasSession) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect authenticated users away from login
  if (AUTH_PATHS.includes(pathname) && hasSession && pathname === "/login") {
    return NextResponse.redirect(new URL("/admin", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/contribute/:path*",
    "/officer/:path*",
    "/research/:path*",
    "/login",
  ],
};
