import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isAxiosError } from "axios";
import { api } from "../../api";
import { logErrorResponse } from "../../_utils/utils";

type CookieOptions = {
  expires?: Date;
  path?: string;
  maxAge?: number;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none";
};

function parseAndSetCookies(
  setCookie: string | string[],
  cookieStore: Awaited<ReturnType<typeof cookies>>,
) {
  const cookieArray = Array.isArray(setCookie) ? setCookie : [setCookie];

  for (const cookieStr of cookieArray) {
    const parts = cookieStr.split(";").map((part) => part.trim());
    const [nameValue, ...attributes] = parts;
    const eqIdx = nameValue.indexOf("=");
    if (eqIdx === -1) continue;

    const name = nameValue.slice(0, eqIdx);
    const value = nameValue.slice(eqIdx + 1);
    const options: CookieOptions = {};

    for (const attr of attributes) {
      const [attrKey, attrVal] = attr.split("=");
      const key = attrKey.toLowerCase();

      if (key === "expires" && attrVal) {
        options.expires = new Date(attrVal);
      } else if (key === "path" && attrVal) {
        options.path = attrVal;
      } else if (key === "max-age" && attrVal) {
        options.maxAge = Number(attrVal);
      } else if (key === "httponly") {
        options.httpOnly = true;
      } else if (key === "secure") {
        options.secure = true;
      } else if (key === "samesite" && attrVal) {
        const s = attrVal.toLowerCase();
        if (s === "lax" || s === "strict" || s === "none") {
          options.sameSite = s;
        }
      }
    }

    if (name === "accessToken" || name === "refreshToken") {
      cookieStore.set(name, value, options);
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const apiRes = await api.post("/auth/register", body);

    const cookieStore = await cookies();
    const setCookie = apiRes.headers["set-cookie"];

    if (setCookie) {
      parseAndSetCookies(setCookie, cookieStore);
      return NextResponse.json(apiRes.data, { status: apiRes.status });
    }

    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  } catch (error) {
    if (isAxiosError(error)) {
      logErrorResponse(error.response?.data);
      return NextResponse.json(
        { error: error.message, response: error.response?.data },
        { status: error.status ?? error.response?.status ?? 500 },
      );
    }
    logErrorResponse({ message: (error as Error).message });
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}