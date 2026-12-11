// Where the book PDF lives. Online: Vercel Blob. Local mode: .data/books on disk.

import { promises as fs } from "fs";
import path from "path";
import { put, del } from "@vercel/blob";
import { LOCAL } from "./local";

const DIR = path.join(process.env.DATA_DIR || path.join(process.cwd(), ".data"), "books");

export async function saveBook(id: string, file: File): Promise<string> {
  if (LOCAL) {
    await fs.mkdir(DIR, { recursive: true });
    await fs.writeFile(path.join(DIR, `${id}.pdf`), Buffer.from(await file.arrayBuffer()));
    return `local:${id}`;
  }
  const blob = await put(`books/${id}.pdf`, file, { access: "public", contentType: "application/pdf", addRandomSuffix: true });
  return blob.url;
}

export async function removeBook(url: string): Promise<void> {
  if (url.startsWith("local:")) await fs.rm(path.join(DIR, `${url.slice(6)}.pdf`), { force: true });
  else await del(url);
}

// Returns the response for a stored book, honouring a Range header.
export async function readBook(url: string, range: string | null): Promise<Response | null> {
  if (!url.startsWith("local:")) {
    const up = await fetch(url, { headers: range ? { range } : {}, cache: "no-store" });
    if (!up.ok && up.status !== 206) return null;
    const h = new Headers();
    for (const k of ["content-length", "content-range"]) { const v = up.headers.get(k); if (v) h.set(k, v); }
    return new Response(up.body, { status: up.status, headers: h });
  }
  const file = path.join(DIR, `${url.slice(6)}.pdf`);
  let buf: Buffer;
  try { buf = await fs.readFile(file); } catch { return null; }
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range);
  if (m && (m[1] || m[2])) {
    const size = buf.length;
    let start = m[1] ? Number(m[1]) : size - Number(m[2]);
    let end = m[1] && m[2] ? Number(m[2]) : size - 1;
    start = Math.max(0, start); end = Math.min(size - 1, end);
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    const part = buf.subarray(start, end + 1);
    return new Response(new Uint8Array(part), { status: 206, headers: { "Content-Length": String(part.length), "Content-Range": `bytes ${start}-${end}/${size}` } });
  }
  return new Response(new Uint8Array(buf), { status: 200, headers: { "Content-Length": String(buf.length) } });
}
