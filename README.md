# Gym Holiday Challenge Leaderboard

A Next.js + Neon leaderboard for the Concept2 Holiday Challenge. Members connect their Concept2 Logbook once and their meters show up automatically.

- **Counts:** RowErg (incl. Dynamic and Slides), SkiErg, BikeErg at ½, for workouts dated Nov 26 – Dec 24, 2026.
- **Donations:** $0 until 100k (50k for kids/adaptive), then $0.02/km for the first 100k (or 50k) and $0.04/km after.
- **Updates:** Concept2 webhooks re-sync a member within seconds of a new, edited, or deleted workout. A daily cron re-syncs everyone as a backup, and members can tap "Sync now".
- **Privacy:** Each member picks John Smith / J. Smith / John S. / John (default John S.), can hide from the board, or can delete their data.

## Setup (about 20 minutes)

You need Node 20+ (`node -v`). If yours is older: `nvm use 21` or `brew install node`.

### 1. Put it on GitHub and Vercel

```bash
git init && git add -A && git commit -m "Holiday leaderboard"
```

Create an empty GitHub repo, push to it, then go to vercel.com → **Add New… → Project** → import the repo. The first deploy will fail because environment variables are missing. That's expected. Note your URL, e.g. `https://gym-holiday.vercel.app`.

### 2. Add Neon from inside Vercel

In the Vercel project: **Storage → Create Database → Neon** (Marketplace) → pick a region near you (e.g. US East) → free plan → **Connect** to this project for all environments. Vercel adds `DATABASE_URL` for you, and Neon bills through your Vercel account. The free tier is far more than 30 people need.

Create the tables from your machine:

```bash
npm install
npx vercel link          # pick the project you just created
npx vercel env pull .env.local
npm run db:setup         # → "Database is ready."
```

(Or paste `schema.sql` into the Neon SQL Editor, reachable from Vercel → Storage → your DB → Open in Neon.)

### 3. Register a Concept2 API key

Sign in at https://log.concept2.com/developers/keys and create an application:

- **Redirect URI:** `https://<your-app>.vercel.app/api/auth/callback`
- **Scopes:** read-only (`user:read`, `results:read`). Read-only apps can use the live logbook without waiting for Concept2 approval.
- **Webhook URL** (in the same developer portal): `https://<your-app>.vercel.app/api/webhook?secret=<WEBHOOK_SECRET>`

Copy the Client ID and Client Secret.

### 4. Set environment variables in Vercel

Project → **Settings → Environment Variables** (Production):

| Name | Value |
| --- | --- |
| `C2_CLIENT_ID` / `C2_CLIENT_SECRET` | from step 3 |
| `APP_URL` | `https://<your-app>.vercel.app` (no trailing slash) |
| `SESSION_SECRET`, `WEBHOOK_SECRET`, `CRON_SECRET` | each `openssl rand -hex 32` (`WEBHOOK_SECRET` must match the webhook URL) |
| `NEXT_PUBLIC_GYM_NAME` | your gym's name |

Then **Deployments → ⋯ → Redeploy**.

### 5. Try it

Open the site → **Join** → sign in with Concept2 → you land on your settings page with your meters. Share the URL with the gym.

## Notes

- **Cron:** Vercel Hobby runs cron once a day (`vercel.json`, 9:00 UTC). Webhooks handle real-time updates; the cron is only a backup.
- **Local dev:** `npm run dev`. To log in locally, the Concept2 key needs `http://localhost:3000/api/auth/callback` as its redirect URI and `APP_URL=http://localhost:3000` in `.env.local`. Testing on the deployed site is usually simpler.
- **Next year:** change `CHALLENGE_START` / `CHALLENGE_END` env vars and run the cron, or have members tap "Sync now".
- **Dollar amounts are estimates.** Concept2 only counts meters from members who picked a charity on their Logbook front page, and the app reminds people of that.
