import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "__Host-sid";

export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE_NAME)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

// TODO: Add more protected paths here as they come
export const config = {
  matcher: ["/project/:path*"],
};
