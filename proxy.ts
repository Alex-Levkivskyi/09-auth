import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { parseSetCookie } from "cookie";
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
    const parsed = parseSetCookie(rawCookie);
    if (!parsed.name || parsed.value === undefined) continue;
    response.cookies.set(parsed.name, parsed.value, {
      expires: parsed.expires,
      path: parsed.path,
      maxAge: parsed.maxAge,
      httpOnly: parsed.httpOnly,
      secure: parsed.secure,
      sameSite: parsed.sameSite,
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

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  let isAuthenticated = Boolean(accessToken);
  let setCookieFromSession: string | string[] | undefined;

  if (!accessToken && refreshToken) {
    try {
      const sessionResponse = await checkSession();
      setCookieFromSession = sessionResponse.headers?.["set-cookie"];
      const data = sessionResponse.data as { success?: boolean } | null;
      isAuthenticated =
        typeof data === "object" && data !== null && "success" in data
          ? Boolean(data.success)
          : Boolean(data);
    } catch {
      isAuthenticated = false;
    }
  }

  if (isPrivateRoute && !isAuthenticated) {
    const res = NextResponse.redirect(new URL("/sign-in", request.url));
    applySetCookies(setCookieFromSession, res);
    return res;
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