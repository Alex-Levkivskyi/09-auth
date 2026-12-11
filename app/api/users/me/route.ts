import { NextRequest, NextResponse } from "next/server";
import { isAxiosError } from "axios";
import { api, getAuthHeaders } from "@/app/api/api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const headers = await getAuthHeaders();
    const backendRes = await api.get("/users/me", { headers });

    return NextResponse.json(backendRes.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error fetching current user:", error);
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    return NextResponse.json(
      { error: "Failed to fetch user", message: "Failed to fetch user" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const headers = await getAuthHeaders();
    const backendRes = await api.patch("/users/me", body, { headers });

    return NextResponse.json(backendRes.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error updating current user:", error);
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    return NextResponse.json(
      { error: "Failed to update user", message: "Failed to update user" },
      { status: 500 },
    );
  }
}