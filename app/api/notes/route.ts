import { NextRequest, NextResponse } from "next/server";
import { isAxiosError } from "axios";
import { api, getAuthHeaders } from "@/app/api/api";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = Number(searchParams.get("page") ?? 1);
    const perPage = Number(searchParams.get("perPage") ?? 12);
    const search = (searchParams.get("search") ?? "").trim();
    const rawTag = searchParams.get("tag") ?? "";
    const tag = rawTag.toLowerCase() === "all" ? "" : rawTag.trim();

    const params: Record<string, string | number> = {
      page,
      perPage,
    };

    if (search) {
      params.search = search;
    }

    if (tag) {
      params.tag = tag;
    }

    const headers = await getAuthHeaders();
    const backendRes = await api.get("/notes", { params, headers });

    return NextResponse.json(backendRes.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error fetching notes:", error);
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    return NextResponse.json(
      { error: "Failed to fetch notes", message: "Failed to fetch notes" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const headers = await getAuthHeaders();
    const backendRes = await api.post("/notes", body, { headers });

    return NextResponse.json(backendRes.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error creating note:", error);
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    return NextResponse.json(
      { error: "Failed to create note", message: "Failed to create note" },
      { status: 500 },
    );
  }
}