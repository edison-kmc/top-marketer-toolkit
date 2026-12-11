// Tiny key/value store. Every document lives as one field in a hash named after
// its parent collection, so reading a document and listing a collection are both
// single calls.
//
// Production: Upstash Redis over its REST API (add it from the Vercel
// Marketplace; it sets KV_REST_API_URL / KV_REST_API_TOKEN).
// Local dev without those: a JSON file in .data/ (git-ignored).

import { promises as fs } from "fs";
import path from "path";

type Json = Record<string, unknown>;

const URL_ = process.env.LOCAL_MODE === "1" ? undefined : process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmd: (string | number)[]): Promise<unknown> {
  const r = await fetch(URL_!, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  const j = (await r.json()) as { result?: unknown; error?: string };
  if (!r.ok || j.error) throw new Error("store: " + (j.error || r.status));
  return j.result;
}

// ---- local file fallback (dev only) ----
const FILE = path.join(process.env.DATA_DIR || path.join(process.cwd(), ".data"), "store.json");
let mem: Record<string, Record<string, string>> | null = null;
async function local() {
  if (process.env.NODE_ENV === "production" && process.env.LOCAL_MODE !== "1") throw new Error("No database configured: set KV_REST_API_URL and KV_REST_API_TOKEN");
  if (!mem) {
    try { mem = JSON.parse(await fs.readFile(FILE, "utf8")); } catch { mem = {}; }
  }
  return mem!;
}
async function flush() {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(mem));
}

function split(docPath: string): [string, string] {
  const i = docPath.lastIndexOf("/");
  if (i <= 0) throw new Error("bad path");
  return ["h:" + docPath.slice(0, i), docPath.slice(i + 1)];
}

export async function getDoc(docPath: string): Promise<Json | null> {
  const [h, id] = split(docPath);
  const raw = URL_ ? ((await redis(["HGET", h, id])) as string | null) : (await local())[h]?.[id] ?? null;
  return raw ? (JSON.parse(raw) as Json) : null;
}

export async function setDoc(docPath: string, data: Json): Promise<void> {
  const [h, id] = split(docPath);
  const raw = JSON.stringify(data);
  if (URL_) await redis(["HSET", h, id, raw]);
  else { const m = await local(); (m[h] ||= {})[id] = raw; await flush(); }
}

export async function deleteDoc(docPath: string): Promise<void> {
  const [h, id] = split(docPath);
  if (URL_) await redis(["HDEL", h, id]);
  else { const m = await local(); if (m[h]) delete m[h][id]; await flush(); }
}

export async function listCollection(colPath: string): Promise<{ id: string; data: Json }[]> {
  const h = "h:" + colPath;
  let pairs: Record<string, string>;
  if (URL_) {
    const arr = ((await redis(["HGETALL", h])) as string[] | null) || [];
    pairs = {};
    for (let i = 0; i < arr.length; i += 2) pairs[arr[i]] = arr[i + 1];
  } else pairs = (await local())[h] || {};
  return Object.entries(pairs).map(([id, raw]) => ({ id, data: JSON.parse(raw) as Json }));
}

// Counter with expiry, for sign-in attempts and the daily AI cap.
export async function bump(key: string, ttlSeconds: number): Promise<number> {
  if (URL_) {
    const n = (await redis(["INCR", "c:" + key])) as number;
    if (n === 1) await redis(["EXPIRE", "c:" + key, ttlSeconds]);
    return n;
  }
  const m = await local();
  const c = (m["counters"] ||= {});
  const cur = c[key] ? JSON.parse(c[key]) : { n: 0, until: 0 };
  if (cur.until < Date.now()) { cur.n = 0; cur.until = Date.now() + ttlSeconds * 1000; }
  cur.n++;
  c[key] = JSON.stringify(cur);
  await flush();
  return cur.n;
}
