// Purchase check against GoHighLevel. The buyer's comp password is written to a
// contact custom field by the purchase workflow in GHL; we look the contact up by
// email and compare. The token never leaves the server.

const BASE = "https://services.leadconnectorhq.com";

function headers() {
  const token = process.env.GHL_API_TOKEN;
  if (!token) throw new Error("GHL_API_TOKEN is not set");
  return { Authorization: `Bearer ${token}`, Version: "2021-07-28", "Content-Type": "application/json", Accept: "application/json" };
}

type Contact = { id: string; email?: string; customFields?: { id: string; value?: unknown }[] };

async function findContact(email: string): Promise<Contact | null> {
  const locationId = process.env.GHL_LOCATION_ID;
  if (!locationId) throw new Error("GHL_LOCATION_ID is not set");
  const r = await fetch(`${BASE}/contacts/search`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ locationId, pageLimit: 1, filters: [{ field: "email", operator: "eq", value: email }] }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`GHL search failed (${r.status})`);
  const j = (await r.json()) as { contacts?: Contact[] };
  return j.contacts?.[0] ?? null;
}

// Which custom fields hold a password that unlocks this app. Comma-separated ids.
function passwordFieldIds(): string[] {
  return (process.env.GHL_PASSWORD_FIELD_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function checkPurchase(email: string, password: string): Promise<boolean> {
  const ids = passwordFieldIds();
  if (!ids.length) throw new Error("GHL_PASSWORD_FIELD_IDS is not set");
  const c = await findContact(email);
  if (!c || (c.email || "").toLowerCase() !== email.toLowerCase()) return false;
  const given = password.trim();
  if (!given) return false;
  return (c.customFields || []).some((f) => ids.includes(f.id) && typeof f.value === "string" && f.value.trim() !== "" && sameText(f.value.trim(), given));
}
