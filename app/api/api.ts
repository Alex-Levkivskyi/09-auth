import { cookies } from "next/headers";
import { api } from "@/lib/api/api";

export { api };

export async function getAuthHeaders(): Promise<{ Cookie?: string }> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  return cookieHeader ? { Cookie: cookieHeader } : {};
}