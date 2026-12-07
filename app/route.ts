// The app itself: one page, served only to signed-in buyers (middleware checks
// the session first). shell/app.html is the toolkit's markup and styles;
// public/runtime.js and public/app.js run it.

import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";

let html: string | null = null;

export async function GET() {
  if (!html || process.env.NODE_ENV !== "production") html = await fs.readFile(path.join(process.cwd(), "shell", "app.html"), "utf8");
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
