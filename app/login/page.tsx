"use client";

import { useEffect, useState } from "react";
import "./login.css";

const MESSAGES: Record<string, string> = {
  missing: "Enter your email and your book password.",
  no_match: "That email and password don't match a book purchase. Use the email you bought with and the password from your purchase email.",
  too_many_tries: "Too many tries. Wait 15 minutes and try again.",
  check_failed: "We couldn't check your purchase just now. Try again in a minute.",
};

export default function Login() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  // Register the service worker here too, so Chrome offers "Install" before sign-in.
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: f.get("email"), password: f.get("password") }),
      });
      if (r.ok) { window.location.href = "/"; return; }
      const j = await r.json().catch(() => ({}));
      setMsg(MESSAGES[j.code] || "Something went wrong. Try again.");
    } catch {
      setMsg("You seem to be offline. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <main className="lg">
      <div className="card">
        <p className="eyebrow">Krista Mashore</p>
        <h1>Top Marketer Toolkit</h1>
        <p className="sub">The companion app for <i>Top Producer = Top Marketer</i>. Sign in with the email you bought the book with and the password from your purchase email.</p>
        <form onSubmit={submit}>
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Book password<input name="password" type="password" autoComplete="current-password" required /></label>
          {msg && <p className="err" role="alert">{msg}</p>}
          <button disabled={busy}>{busy ? "Checking…" : "Sign in"}</button>
        </form>
        <p className="help">Can&apos;t find your password? Search your inbox for your book purchase email, or contact Krista&apos;s team.</p>
      </div>
    </main>
  );
}
