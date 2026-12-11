// Document storage for the app: reminders (per buyer), the book record and the
// shared podcast episodes. Access rules live here, on the server.
//
//   data/users/<uid>/...  only that buyer can read or write
//   book/...              any signed-in buyer reads; admins write
//   podcast/...           any signed-in buyer reads; a buyer may create an
//                         episode that doesn't exist yet; admins may replace

import { currentSession, fail, json } from "@/lib/auth";
import type { Session } from "@/lib/session";
import { deleteDoc, getDoc, listCollection, setDoc } from "@/lib/store";

export const runtime = "nodejs";

const SEG = /^[A-Za-z0-9_-]{1,64}$/;
const MAX_DOC_BYTES = 200_000;

function parse(p: unknown): string[] | null {
  if (typeof p !== "string") return null;
  const segs = p.split("/");
  return segs.length >= 2 && segs.length <= 8 && segs.every((x) => SEG.test(x)) ? segs : null;
}

function canRead(s: Session, segs: string[]) {
  if (segs[0] === "data") return segs[1] === "users" && segs[2] === s.uid;
  return segs[0] === "book" || segs[0] === "podcast";
}

async function canWrite(s: Session, segs: string[], docPath: string) {
  if (segs[0] === "data") return segs[1] === "users" && segs[2] === s.uid;
  if (segs[0] === "book") return s.admin;
  if (segs[0] === "podcast") return s.admin || !(await getDoc(docPath));
  return false;
}

export async function GET(req: Request) {
  const s = await currentSession();
  if (!s) return fail("not_signed_in", 401);
  const u = new URL(req.url);
  const doc = u.searchParams.get("doc");
  const col = u.searchParams.get("col");
  const segs = parse(doc ?? col);
  if (!segs || !canRead(s, segs)) return fail("not_allowed", 403);
  if (doc) return json({ data: await getDoc(doc) });
  return json({ docs: await listCollection(col!) });
}

export async function POST(req: Request) {
  const s = await currentSession();
  if (!s) return fail("not_signed_in", 401);
  let b: { op?: string; path?: string; data?: Record<string, unknown> };
  try { b = await req.json(); } catch { return fail("bad_request", 400); }
  const segs = parse(b.path);
  if (!segs || !(await canWrite(s, segs, b.path!))) return fail("not_allowed", 403);
  const path = b.path!;

  if (b.op === "delete") { await deleteDoc(path); return json({ ok: true }); }
  if (!b.data || typeof b.data !== "object" || Array.isArray(b.data)) return fail("bad_request", 400);
  const next = b.op === "update" ? { ...((await getDoc(path)) || {}), ...b.data } : b.data;
  if (JSON.stringify(next).length > MAX_DOC_BYTES) return fail("too_large", 413);
  if (b.op === "set" || b.op === "update") { await setDoc(path, next); return json({ ok: true }); }
  return fail("bad_request", 400);
}
