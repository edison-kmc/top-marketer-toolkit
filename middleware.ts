import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, readSession } from "./lib/session";

// Everything needs a signed-in buyer except the sign-in page itself.
const OPEN = ["/login", "/api/login"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (OPEN.includes(pathname)) return NextResponse.next();
  const s = await readSession(req.cookies.get(COOKIE)?.value);
  if (s) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ code: "not_signed_in" }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|icon|robots.txt).*)"],
};
