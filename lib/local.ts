// Local mode: the app runs on one computer only (bound to 127.0.0.1), with no
// Vercel, no GHL sign-in, and data plus the book kept in the .data folder.
// Turn it on with LOCAL_MODE=1 in .env.local.
export const LOCAL = process.env.LOCAL_MODE === "1";
export const LOCAL_OWNER = (process.env.LOCAL_OWNER_EMAIL || "owner@this-computer.local").toLowerCase();
