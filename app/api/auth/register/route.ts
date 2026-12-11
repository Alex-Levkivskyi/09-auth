import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isAxiosError } from "axios";
import { api } from "@/app/api/api";

export const dynamic = "force-dynamic";

function applySetCookieHeaders(
  setCookieHeader: string | string[] | undefined,
  response: NextResponse,
) {
  if (!setCookieHeader) return;
  const list = Array.isArray(setCookieHeader)
    ? setCookieHeader
    : [setCookieHeader];

  for (const raw of list) {
    const firstPart = raw.split(";")[0]?.trim();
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
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();

    const backendRes = await api.post("/auth/register", body, {
      headers: cookieHeader ? { Cookie: cookieHeader } : {},
    });

    const res = NextResponse.json(backendRes.data, {
      status: backendRes.status,
    });
    applySetCookieHeaders(
      backendRes.headers?.["set-cookie"] as string | string[] | undefined,
      res,
    );
    return res;
  } catch (error) {
    console.error("Error during registration:", error);
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    return NextResponse.json(
      { error: "Registration failed", message: "Registration failed" },
      { status: 500 },
    );
  }
}