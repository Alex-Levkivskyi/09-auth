import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isAxiosError } from "axios";
import { api } from "@/app/api/api";

export const dynamic = "force-dynamic";

function clearAuthCookies(response: NextResponse) {
  response.cookies.delete("accessToken");
  response.cookies.delete("refreshToken");
}

export async function POST() {
  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();

    const backendRes = await api.post(
      "/auth/logout",
      {},
      {
        headers: cookieHeader ? { Cookie: cookieHeader } : {},
      },
    );

    const res = NextResponse.json(backendRes.data ?? { success: true }, {
      status: backendRes.status,
    });
    clearAuthCookies(res);
    return res;
  } catch (error) {
    console.error("Error during logout:", error);
    if (isAxiosError(error) && error.response) {
      const res = NextResponse.json(error.response.data, {
        status: error.response.status,
      });
      clearAuthCookies(res);
      return res;
    }
    const res = NextResponse.json(
      { error: "Logout failed", message: "Logout failed" },
      { status: 500 },
    );
    clearAuthCookies(res);
    return res;
  }
}