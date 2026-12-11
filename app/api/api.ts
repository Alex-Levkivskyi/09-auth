import axios from "axios";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "https://notehub-api.goit.study";

export function createBackendClient(cookieHeader?: string | null) {
  return axios.create({
    baseURL: BACKEND_URL,
    withCredentials: true,
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
  });
}

export function forwardSetCookies(
  backendHeaders: Record<string, unknown>,
  response: Response
) {
  const setCookie = backendHeaders["set-cookie"];
  if (!setCookie) return;

  const cookies = Array.isArray(setCookie) ? setCookie : [String(setCookie)];
  for (const cookie of cookies) {
    // Прибираємо жорстку прив'язку до чужого Domain, щоб кука сіла на поточний домен Vercel
    const sanitized = cookie.replace(/;\s*Domain=[^;]+/gi, "");
    response.headers.append("Set-Cookie", sanitized);
  }
}