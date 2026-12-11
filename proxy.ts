import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { checkSession } from "@/lib/api/serverApi";

const privateRoutes = ["/profile", "/notes"];
const publicRoutes = ["/sign-in", "/sign-up"];

const matchesRoute = (pathname: string, routes: string[]) =>
  routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

const applySetCookies = (
  setCookieHeader: string | string[] | undefined,
  response: NextResponse,
) => {
  if (!setCookieHeader) return;
  const cookiesList = Array.isArray(setCookieHeader)
    ? setCookieHeader
    : [setCookieHeader];

  for (const rawCookie of cookiesList) {
    const firstPart = rawCookie.split(";")[0]?.trim();
    if (!firstPart) continue;
    const eqIndex = firstPart.indexOf("=");
    if (eqIndex <= 0) continue;

    const name = firstPart.slice(0, eqIndex);
    const value = firstPart.slice(eqIndex + 1);
    response.cookies.set(name, value, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPrivateRoute = matchesRoute(pathname, privateRoutes);
  const isPublicRoute = matchesRoute(pathname, publicRoutes);

  if (!isPrivateRoute && !isPublicRoute) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  let isAuthenticated = false;
  let setCookieFromSession: string | string[] | undefined;

  if (accessToken || refreshToken) {
    try {
      const sessionResponse = await checkSession();
      isAuthenticated = Boolean(sessionResponse.data);
      setCookieFromSession = sessionResponse.headers?.["set-cookie"];
    } catch {
      isAuthenticated = false;
    }
  }

  if (isPrivateRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isPublicRoute && isAuthenticated) {
    const res = NextResponse.redirect(new URL("/", request.url));
    applySetCookies(setCookieFromSession, res);
    return res;
  }

  const response = NextResponse.next();
  applySetCookies(setCookieFromSession, response);
  return response;
}

export const config = {
  matcher: ["/profile/:path*", "/notes/:path*", "/sign-in", "/sign-up"],
};