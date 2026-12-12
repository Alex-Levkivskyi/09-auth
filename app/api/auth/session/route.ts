import { NextResponse } from "next/server";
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

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;
    const refreshToken = cookieStore.get("refreshToken")?.value;

    if (accessToken) {
      return NextResponse.json({ success: true });
    }

    if (refreshToken) {
      const apiRes = await api.get("/auth/session", {
        headers: {
          Cookie: cookieStore.toString(),
        },
      });

      const setCookie = apiRes.headers["set-cookie"];
      if (setCookie) {
        parseAndSetCookies(setCookie, cookieStore);
        return NextResponse.json({ success: true }, { status: 200 });
      }
    }

    return NextResponse.json({ success: false }, { status: 200 });
  } catch (error) {
    if (isAxiosError(error)) {
      logErrorResponse(error.response?.data);
      return NextResponse.json({ success: false }, { status: 200 });
    }
    logErrorResponse({ message: (error as Error).message });
    return NextResponse.json({ success: false }, { status: 200 });
  }
}