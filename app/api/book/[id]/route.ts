// Serves the book PDF to signed-in buyers only, passing through range requests
// so the reader can load pages as it goes.

import { currentSession, fail } from "@/lib/auth";
import { getDoc } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await currentSession();
  if (!s) return fail("not_signed_in", 401);
  const { id } = await ctx.params;
  if (!/^[0-9a-f]{32}$/.test(id)) return fail("not_found", 404);
  const rec = await getDoc(`assets/files/${id}`);
  if (!rec?.url) return fail("not_found", 404);

  const range = req.headers.get("range");
  const up = await fetch(String(rec.url), { headers: range ? { range } : {}, cache: "no-store" });
  if (!up.ok && up.status !== 206) return fail("not_found", 404);

  const h = new Headers({ "Content-Type": "application/pdf", "Cache-Control": "private, max-age=3600", "Accept-Ranges": "bytes" });
  for (const k of ["content-length", "content-range"]) { const v = up.headers.get(k); if (v) h.set(k, v); }
  return new Response(up.body, { status: up.status, headers: h });
}
