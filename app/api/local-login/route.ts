// Local mode only: signs in the computer's owner without a password. The server
// listens on 127.0.0.1 in local mode, so nothing outside this computer can reach it.

import { cookies } from "next/headers";
import { LOCAL, LOCAL_OWNER } from "@/lib/local";
import { COOKIE, cookieOptions, createSession } from "@/lib/session";

export async function GET(req: Request) {
  if (!LOCAL) return new Response("Not found", { status: 404 });
  const { value, maxAge } = await createSession(LOCAL_OWNER);
  (await cookies()).set(COOKIE, value, cookieOptions(maxAge * 12));
  return Response.redirect(new URL("/", req.url), 303);
}
