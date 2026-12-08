// Signed session cookie. Uses Web Crypto so the same code runs in middleware
// (Edge) and in API routes (Node). No session table needed.

export const COOKIE = "tm_session";
const MAX_AGE_DAYS = 30;

export type Session = { uid: string; email: string; admin: boolean; exp: number };

const enc = new TextEncoder();

function b64url(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of arr) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): string {
  const pad = s.length % 4 ? "=".repeat(4 - (s.length % 4)) : "";
  return atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
}

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is missing or shorter than 32 characters");
  return s;
}

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

export async function userIdFor(email: string): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", enc.encode("tm:" + email.trim().toLowerCase()));
  return Array.from(new Uint8Array(h).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function isAdminEmail(email: string): boolean {
  if (process.env.LOCAL_MODE === "1") return true; // the computer's owner manages their own copy
  const list = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}

export async function createSession(email: string): Promise<{ value: string; maxAge: number }> {
  const maxAge = MAX_AGE_DAYS * 86400;
  const s: Session = {
    uid: await userIdFor(email),
    email: email.trim().toLowerCase(),
    admin: isAdminEmail(email),
    exp: Math.floor(Date.now() / 1000) + maxAge,
  };
  const body = b64url(enc.encode(JSON.stringify(s)));
  return { value: body + "." + (await hmac(body)), maxAge };
}

export async function readSession(value: string | undefined): Promise<Session | null> {
  if (!value) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;
  try {
    if ((await hmac(body)) !== sig) return null;
    const s = JSON.parse(fromB64url(body)) as Session;
    if (!s.uid || s.exp < Date.now() / 1000) return null;
    // Re-read the admin list each time so removing someone takes effect at once.
    s.admin = isAdminEmail(s.email);
    return s;
  } catch {
    return null;
  }
}

export function cookieOptions(maxAge: number) {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production" && process.env.LOCAL_MODE !== "1", sameSite: "lax" as const, path: "/", maxAge };
}
