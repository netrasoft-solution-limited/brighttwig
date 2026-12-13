# Playful Kids Learning Platform

Exported from [this OS](https://www.magicpatterns.com/os/1sp679iBPCemZHoGCF6Svj) on [Magic Patterns](https://magicpatterns.com).

## Getting started

The real sign-up/log-in flow (`pages/brighttwig/`) needs the API running first.

1. `cd backend && npm install && npm run db:up && npm run db:migrate && npm run db:seed` (starts local Postgres, creates the tables, seeds lesson content)
2. `cd backend && cp .env.example .env && npm run start:dev` (API on http://127.0.0.1:4000)
3. From the repo root: `npm install`, `npm run dev`, then open the page you want from the home page

The dev server proxies `/api` to the backend (see `vite.config.ts`), so the browser only ever talks to one address — needed for the session cookie to work. No `.env.local` is needed unless the API lives somewhere the proxy can't reach.

The other four pages render components in isolation with mock data and don't need the API.

## Pages

- [BrightTwig](pages/brighttwig/) — `src/sWNdg2vkasKoa2s3xbMBrv.design` — the real flow: landing → sign up/log in (via the API) → dashboard
- [Dashboard](pages/dashboard/) — `src/gbvo3Zdnjw8ooqcraDBbhb.screen`
- [Landing Page](pages/landing-page/) — `src/uzPeXPb9EmYeMJ1GCvUWux.screen`
- [Log In](pages/log-in/) — `src/txTgE53PNAheqhCLAGJJ5f.screen`
- [Sign Up](pages/sign-up/) — `src/iLk8TBiCCthbFoRepvejnN.screen`
- [Privacy Policy](pages/privacy/) — `src/privacy` — standalone static page, linked from the landing page footer and every auth screen

## Backend

`backend/` is a NestJS + Prisma + Postgres API (session-cookie auth, scrypt password hashing) — same stack and conventions as the other NetraSoft services. See `backend/docker-compose.yml` for the local database and `backend/.env.example` for config.

Two account types share the same login: **parents** (sign up from the landing page, track one child through the five class stages and a weekly report) and **teachers** ("Teaching a class?" link on the sign-up screen, get a join code for their classroom and see a roster of every linked child's progress). A parent links their child to a classroom from the Classes screen using the code their teacher shares.
