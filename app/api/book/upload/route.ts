// Admins upload the book PDF here. Online it goes to Vercel Blob under a random
// name; in local mode it's saved in .data/books. Buyers never see where it is;
// they read it through /api/book/<id>.
// Online, Vercel caps a request body at 4.5 MB, so the PDF must be under 4 MB.

import { currentSession, fail, json } from "@/lib/auth";
import { removeBook, saveBook } from "@/lib/files";
import { LOCAL } from "@/lib/local";
import { deleteDoc, getDoc, setDoc } from "@/lib/store";

export const runtime = "nodejs";
const MAX = LOCAL ? 50 * 1024 * 1024 : 4 * 1024 * 1024;

export async function POST(req: Request) {
  const s = await currentSession();
  if (!s) return fail("not_signed_in", 401);
  if (!s.admin) return fail("not_allowed", 403);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("bad_request", 400);
  if (file.type !== "application/pdf") return fail("not_pdf", 415);
  if (file.size > MAX) return fail("too_large", 413);

  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  const url = await saveBook(id, file);
  await setDoc(`assets/files/${id}`, { url, name: file.name.slice(0, 120), size: file.size });
  return json({ id, sizeBytes: file.size });
}

export async function DELETE(req: Request) {
  const s = await currentSession();
  if (!s) return fail("not_signed_in", 401);
  if (!s.admin) return fail("not_allowed", 403);
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^[0-9a-f]{32}$/.test(id)) return fail("bad_request", 400);
  const rec = await getDoc(`assets/files/${id}`);
  if (rec?.url) await removeBook(String(rec.url)).catch(() => {});
  await deleteDoc(`assets/files/${id}`);
  return json({ ok: true });
}
