// App icons, drawn at request time so there are no image files to keep in sync.
//   /icons/icon-192.png  /icons/icon-512.png        standard icons
//   /icons/maskable-512.png                         Android adaptive icon (extra safe padding)
//   /icons/apple-180.png                            iPhone home screen

import { ImageResponse } from "next/og";

export const runtime = "edge";

const SIZES: Record<string, { size: number; pad: number; round: boolean }> = {
  "icon-192.png": { size: 192, pad: 0, round: true },
  "icon-512.png": { size: 512, pad: 0, round: true },
  "maskable-512.png": { size: 512, pad: 0.12, round: false },
  "apple-180.png": { size: 180, pad: 0, round: false },
};

export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const spec = SIZES[name];
  if (!spec) return new Response("Not found", { status: 404 });
  const { size, pad, round } = spec;
  const inner = size * (1 - pad * 2);

  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: round ? "transparent" : "#C8105F" }}>
        <div
          style={{
            width: round ? size : inner,
            height: round ? size : inner,
            borderRadius: round ? size * 0.22 : 0,
            background: "#C8105F",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#F5F2EB",
          }}
        >
          <div style={{ fontSize: inner * 0.42, fontWeight: 700, letterSpacing: -inner * 0.02, lineHeight: 1, fontFamily: "Georgia, serif" }}>TM</div>
          <div style={{ width: inner * 0.34, height: Math.max(2, inner * 0.025), background: "#F5F2EB", marginTop: inner * 0.06, borderRadius: 99 }} />
        </div>
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=86400" } },
  );
}
