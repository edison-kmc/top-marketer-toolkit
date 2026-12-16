// Serves the book PDF to signed-in buyers only, passing through range requests
// so the reader can load pages as it goes.

import { currentSession, fail } from "@/lib/auth";
import { readBook } from "@/lib/files";
import { getDoc } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await currentSession();
  if (!s) return fail("not_signed_in", 401);
  const { id } = await ctx.params;
  if (!/^[0-9a-f]{32}$/.test(id)) return fail("not_found", 404);
  const rec = await getDoc(`assets/files/${id}`);
  if (!rec?.url) return fail("not_found", 404);

  const r = await readBook(String(rec.url), req.headers.get("range"));
  if (!r) return fail("not_found", 404);
  r.headers.set("Content-Type", "application/pdf");
  r.headers.set("Cache-Control", "private, max-age=3600");
  r.headers.set("Accept-Ranges", "bytes");
  return r;
}
