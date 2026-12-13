# Deploying the BrightTwig test site (free)

This puts BrightTwig online to try. Password-reset emails start in **simulated**
mode (logged, not sent). It is not for real families yet.

| Part | Service | Free plan limits worth knowing |
|---|---|---|
| Website | **Vercel** (project root: repo root) | None that matter here |
| API | **Render** (`render.yaml`, root `backend/`) | Sleeps after ~15 min idle; the next visit takes about a minute to wake it |
| Database | **Neon** Postgres | 0.5 GB |

Everything deploys from GitHub: `netrasoft-solution-limited/brighttwig`.

## 1. Neon (database)
1. Create a project called `brighttwig`, region **Europe (Frankfurt)** to sit next to the Render API.
2. Open **Connect** and copy the connection string. Prefer **Connection pooling off** (the direct connection). A pooled (`-pooler`) string also works: the start script runs migrations before the API starts, and only one instance runs. It looks like `postgresql://…@ep-….eu-central-1.aws.neon.tech/neondb?sslmode=require`.

## 2. Render (API)
1. Click **New → Blueprint**, choose the `brighttwig` repository (give Render access to the `netrasoft-solution-limited` organisation if asked), and click Apply.
2. Render asks for the values marked `sync: false`:
   - `DATABASE_URL`: the Neon string from step 1.
   - `CORS_ORIGINS`: your Vercel address from step 3, e.g. `https://brighttwig.vercel.app`. You can enter a guess now and correct it after step 3.
   - `RESEND_API_KEY`: leave empty for now (see Email below).
3. The first deploy builds, applies migrations, seeds the lesson catalogue, and starts.
4. Note the service address, e.g. `https://brighttwig-api.onrender.com`. If Render gave it a different name, change the `/api` rewrite in `vercel.json` to match and push.
5. Check it: open `https://<your-api>.onrender.com/api/v1/health` and you should see `{"status":"ok"}`.

## 3. Vercel (website)
1. **Add New → Project** → import `brighttwig` from GitHub.
2. Leave **Root Directory** as the repository root. The framework (Vite) and build settings come from `vercel.json`.
3. Deploy, then copy the site address and put it in Render's `CORS_ORIGINS` if it differs from what you entered. Render redeploys by itself.

The website sends every `/api/...` request through Vercel to Render, so the browser sees one address and the session cookie works (see `vite.config.ts` for why this matters locally too).

## Email (Resend)
The test site starts with `EMAIL_MODE=simulated`: password-reset codes are logged on the API, not emailed, and nothing is sent. To send real emails:
1. In Resend, create an API key, and verify the `brighttwig.netrasoft.co` domain (**Domains → Add domain**, then add the DNS records it shows).
2. In Render (**brighttwig-api → Environment**), set `EMAIL_MODE` = `resend` and `RESEND_API_KEY` = your key. `EMAIL_FROM` is already set to `BrightTwig <no-reply@brighttwig.netrasoft.co>`.

## Photos (Publitio)
Child avatars and classroom cover photos need Publitio on a hosted server (there's no disk to keep local uploads on, so these are refused until it's set up):
1. Create a Publitio account, then an API key + secret (**Settings → API**).
2. Optionally create a folder for BrightTwig's files and note its id.
3. In Render (**brighttwig-api → Environment**), set `PUBLITIO_API_KEY`, `PUBLITIO_API_SECRET`, and optionally `PUBLITIO_FOLDER_ID`.

These three were added to `render.yaml` after the Blueprint's first apply, so Render won't prompt for them automatically — add them by hand in the Environment tab.

## Trying it
- Sign up as a parent from the landing page, or as a teacher via "Teaching a class? Set up your classroom" on the sign-up screen.
- A parent can link their child to a teacher's classroom from the Classes screen, using the code the teacher's dashboard shows.

## Updating
Push to `main`; Render and Vercel redeploy automatically. New database migrations are applied on start.

## Before real families (not free)
- Move the API to an always-on Render plan, so it doesn't sleep.
- Set `NODE_ENV=production` and `EMAIL_MODE=resend` with a real Resend key.
- Consider a fresh database with no test accounts in it.
