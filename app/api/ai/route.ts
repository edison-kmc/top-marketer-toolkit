// AI for the tools, the coach chat and the podcast. Streams plain text back.
// Every call is capped per buyer per day so one account can't run up the bill;
// prepaid credits replace this cap once the billing model is decided.

import Anthropic from "@anthropic-ai/sdk";
import { currentSession, fail } from "@/lib/auth";
import { bump } from "@/lib/store";

export const runtime = "nodejs";
export const maxDuration = 120;

const client = new Anthropic(); // reads ANTHROPIC_API_KEY
const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 60);
const MAX_INPUT_CHARS = 60_000;
const ERR = "\u0000ERR:"; // marker the browser looks for if the stream breaks

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const s = await currentSession();
  if (!s) return fail("not_signed_in", 401);
  if (!process.env.ANTHROPIC_API_KEY) return fail("ai_not_set_up", 503);

  let body: { messages?: Msg[]; prompt?: string };
  try { body = await req.json(); } catch { return fail("bad_request", 400); }

  const messages: Msg[] = Array.isArray(body.messages)
    ? body.messages.filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    : typeof body.prompt === "string" ? [{ role: "user", content: body.prompt }] : [];
  if (!messages.length || messages[0].role !== "user") return fail("bad_request", 400);
  if (messages.reduce((n, m) => n + m.content.length, 0) > MAX_INPUT_CHARS) return fail("too_large", 413);

  const day = new Date().toISOString().slice(0, 10);
  if ((await bump(`ai:${s.uid}:${day}`, 2 * 86400)) > DAILY_LIMIT) return fail("daily_limit", 429);

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 8000,
    output_config: { effort: "medium" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    messages,
  });

  const out = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enc = new TextEncoder();
      try {
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") controller.enqueue(enc.encode(ev.delta.text));
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(enc.encode(ERR + "refused"));
      } catch (e) {
        const code = e instanceof Anthropic.RateLimitError ? "rate_limited" : e instanceof Anthropic.APIError ? "ai_error" : "error";
        console.error("ai route:", e);
        controller.enqueue(enc.encode(ERR + code));
      } finally {
        controller.close();
      }
    },
    cancel() { stream.abort(); },
  });

  return new Response(out, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
