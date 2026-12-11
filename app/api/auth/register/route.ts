import { NextRequest, NextResponse } from "next/server";
import { isAxiosError } from "axios";
import { createBackendClient, forwardSetCookies } from "@/app/api/api";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const client = createBackendClient(request.headers.get("cookie"));
    const backendRes = await client.post("/auth/register", body);

    const res = NextResponse.json(backendRes.data, {
      status: backendRes.status,
    });
    forwardSetCookies(backendRes.headers as Record<string, unknown>, res);
    return res;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    return NextResponse.json(
      { message: "Registration failed" },
      { status: 500 }
    );
  }
}