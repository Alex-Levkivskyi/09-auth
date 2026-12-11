import { NextRequest, NextResponse } from "next/server";
import { isAxiosError } from "axios";
import { createBackendClient, forwardSetCookies } from "@/app/api/api";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const client = createBackendClient(request.headers.get("cookie"));
    const backendRes = await client.get(`/notes/${id}`);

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
      { message: "Failed to fetch note" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const client = createBackendClient(request.headers.get("cookie"));
    const backendRes = await client.patch(`/notes/${id}`, body);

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
      { message: "Failed to update note" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const client = createBackendClient(request.headers.get("cookie"));
    const backendRes = await client.delete(`/notes/${id}`);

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
      { message: "Failed to delete note" },
      { status: 500 }
    );
  }
}