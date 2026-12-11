import { currentSession, fail, json } from "@/lib/auth";

export async function GET() {
  const s = await currentSession();
  if (!s) return fail("not_signed_in", 401);
  return json({ uid: s.uid, email: s.email, admin: s.admin, ai: !!process.env.ANTHROPIC_API_KEY });
}
