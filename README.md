# Top Marketer Toolkit

The companion app for Krista Mashore's book *Top Producer = Top Marketer*. It's built for phones.

People who bought the book sign in with the email they bought with and the password from their purchase email. The app checks both against GoHighLevel. Once signed in, they get:
- 19 tools across five sections, plus the Readiness Scorecard
- the book reader
- the Book Talk podcast, where they can ask the hosts questions
- reminders

## How it fits together

| Piece | Where |
|---|---|
| The app's screens, styles and tools | `shell/app.html` (markup and styles) and `public/app.js` (all the app logic) |
| Bridge to the server, the phone's voices and the mic | `public/runtime.js` |
| Sign-in and purchase check | `app/login`, `app/api/login`, `lib/ghl.ts`, `lib/session.ts`, `middleware.ts` |
| AI | `app/api/ai` (Claude, capped per buyer per day) |
| Saved data (reminders, the book record, podcast episodes) | `app/api/db` and `lib/store.ts` (Upstash Redis) |
| Book PDF | `app/api/book` (Vercel Blob; only signed-in buyers can read it) |

`app.js` came from the claude.ai version of the app and runs unchanged. It still calls `window.claude.use(...)`, and `runtime.js` answers those calls using this app's server.

## Run it on your computer

```
npm install
cp .env.example .env.local     # then fill in the values
npm run dev
```

To sign in locally without a real purchase, set `DEV_LOGIN_PASSWORD` in `.env.local`. That works only on your own computer, never on the live site.

## Use it on one computer only (no Vercel)

Local mode runs the app only on this computer, at http://localhost:3777. It's never published to the internet.
- There's no sign-in. Whoever uses this computer is the owner and can upload the book.
- Reminders, podcast episodes and the book are saved in the `.data` folder.

1. In `.env.local`, set `LOCAL_MODE=1` and a `SESSION_SECRET`. Add `ANTHROPIC_API_KEY` if you want the AI tools.
2. `npm install`, then `npm run build`.
3. Double-click `scripts/start-local.cmd`. It starts the app in the background with no window and writes a log to `.data/server.log`.
4. Open http://localhost:3777 in Chrome, then click **Install** in the address bar. It now opens from the Start menu or taskbar like any other app.

**To start it automatically:** put a shortcut to `scripts/start-local.cmd` in your Windows Startup folder (Win+R, type `shell:startup`). To stop it, run `scripts/stop-local.cmd`. To stop auto-starting, delete that shortcut.

**After changing the code:** run `scripts/stop-local.cmd`, then `npm run build`, then `scripts/start-local.cmd`.

## Deploy (Vercel)

1. Import the repo into Vercel.
2. Add Upstash Redis and a Blob store from the project's Storage tab. Both set their own keys automatically.
3. Add the other variables from `.env.example` under Settings → Environment Variables.
4. Deploy. Then sign in with an `ADMIN_EMAILS` address, open **Book**, and upload the PDF. It must be under 4 MB.

## Rules

- Secrets live only in Vercel environment variables and your own `.env.local`. Never in code, never in git.
- The book PDF is never committed to the repo.
- Changes go on a branch and in through a pull request. The repo owner merges.

## Not built yet

- **Billing.** There's a daily AI cap for now; prepaid credits replace it once the pricing model is chosen.
- **Podcast audio.** It uses the phone's built-in voices. Recorded studio-quality episodes come later.
- **Krista's skills in the tools.** `copywriter`, `hooks`, `content-engine-builder`, `krista-aeo-geo-writer` and `image-creator` go here. Once they're in, the tool prompts move from `app.js` to the server, so buyers can't copy them.
- **Live sync.** Reminders sync between devices when the app is reopened, not instantly.
