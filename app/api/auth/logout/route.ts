import { NextRequest, NextResponse } from "next/server";
import { isAxiosError } from "axios";
import { createBackendClient, forwardSetCookies } from "@/app/api/api";

export async function POST(request: NextRequest) {
  try {
    const client = createBackendClient(request.headers.get("cookie"));
    const backendRes = await client.post("/auth/logout");

    const res = NextResponse.json(backendRes.data ?? { success: true }, {
      status: backendRes.status,
    });
    forwardSetCookies(backendRes.headers as Record<string, unknown>, res);
    res.cookies.delete("accessToken");
    res.cookies.delete("refreshToken");
    return res;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      const res = NextResponse.json(error.response.data, {
        status: error.response.status,
      });
      res.cookies.delete("accessToken");
      res.cookies.delete("refreshToken");
      return res;
    }
    return NextResponse.json({ message: "Logout failed" }, { status: 500 });
  }
}