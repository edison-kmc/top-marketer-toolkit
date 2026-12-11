import { cookies } from "next/headers";
import { COOKIE, readSession, type Session } from "./session";

export async function currentSession(): Promise<Session | null> {
  const jar = await cookies();
  return readSession(jar.get(COOKIE)?.value);
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function fail(code: string, status: number) {
  return json({ code }, status);
}
