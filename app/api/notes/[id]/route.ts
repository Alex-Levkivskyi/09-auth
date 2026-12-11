import { NextRequest, NextResponse } from "next/server";
import { isAxiosError } from "axios";
import { api, getAuthHeaders } from "@/app/api/api";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const headers = await getAuthHeaders();
    const backendRes = await api.get(`/notes/${id}`, { headers });

    return NextResponse.json(backendRes.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error fetching note by id:", error);
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    return NextResponse.json(
      { error: "Failed to fetch note", message: "Failed to fetch note" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const headers = await getAuthHeaders();
    const backendRes = await api.patch(`/notes/${id}`, body, { headers });

    return NextResponse.json(backendRes.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error updating note by id:", error);
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    return NextResponse.json(
      { error: "Failed to update note", message: "Failed to update note" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const headers = await getAuthHeaders();
    const backendRes = await api.delete(`/notes/${id}`, { headers });

    return NextResponse.json(backendRes.data, {
      status: backendRes.status,
    });
  } catch (error) {
    console.error("Error deleting note by id:", error);
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }
    return NextResponse.json(
      { error: "Failed to delete note", message: "Failed to delete note" },
      { status: 500 },
    );
  }
}