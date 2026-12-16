import { cookies } from "next/headers";
import { fail, json } from "@/lib/auth";
import { checkPurchase } from "@/lib/ghl";
import { COOKIE, cookieOptions, createSession } from "@/lib/session";
import { bump } from "@/lib/store";

export const runtime = "nodejs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try { body = await req.json(); } catch { return fail("bad_request", 400); }
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!EMAIL.test(email) || !password) return fail("missing", 400);

  // 8 tries per email per 15 minutes, so passwords can't be guessed.
  if ((await bump(`login:${email}`, 900)) > 8) return fail("too_many_tries", 429);

  let ok = false;
  const devLogin = process.env.NODE_ENV !== "production" && process.env.DEV_LOGIN_PASSWORD;
  if (devLogin && password === devLogin) ok = true;
  else {
    try { ok = await checkPurchase(email, password); }
    catch (e) { console.error("login:", e); return fail("check_failed", 502); }
  }
  if (!ok) return fail("no_match", 401);

  const { value, maxAge } = await createSession(email);
  (await cookies()).set(COOKIE, value, cookieOptions(maxAge));
  return json({ ok: true });
}
