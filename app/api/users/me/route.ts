import { NextRequest, NextResponse } from "next/server";
import { isAxiosError } from "axios";
import { createBackendClient, forwardSetCookies } from "@/app/api/api";

export async function GET(request: NextRequest) {
  try {
    const client = createBackendClient(request.headers.get("cookie"));
    const backendRes = await client.get("/users/me");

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
      { message: "Failed to fetch user" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const client = createBackendClient(request.headers.get("cookie"));
    const backendRes = await client.patch("/users/me", body);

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
      { message: "Failed to update user" },
      { status: 500 }
    );
  }
}