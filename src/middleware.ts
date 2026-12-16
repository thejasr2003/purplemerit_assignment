import { NextResponse, type NextRequest } from "next/server";

/** Route guard: dashboard needs a finished session; onboarding needs any session. */
export function middleware(req: NextRequest) {
  const session = req.cookies.get("ca_session")?.value;
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/onboarding") && !session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (pathname.startsWith("/bookings") && !session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (pathname === "/login" && session === "ready") {
    return NextResponse.redirect(new URL("/bookings", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/login", "/onboarding/:path*", "/bookings/:path*"] };
