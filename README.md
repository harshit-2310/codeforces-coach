# Codeforces Coach

A daily practice plan for Codeforces. Enter a handle and get three problems: one you never finished, one from a weak topic and one that stretches you. After each submission, the coach explains the result and teaches the topic.

## How it works

- **Plan:** compares your solved problems by topic with a sample of active coders one rating band up, then picks problems near your level. This runs in the browser.
- **Coach:** checks the public Codeforces API for new submissions and shows advice for the verdict, plus a short lesson with tested Python and C++ patterns.
- **Login:** uses Codeforces OpenID Connect. No passwords are stored, and nobody can claim another person's handle.
- **Leaderboard:** scores are calculated on the server from Codeforces data, never sent by the browser. A problem at your own level earns 10 points, with 1 more or less for every 50 rating, from 1 to 30. Weeks start on Monday, 00:00 UTC.

## Stack

Plain HTML, CSS and JavaScript, Vercel Functions (Node.js) and Postgres.

| Path | What it does |
| --- | --- |
| `public/index.html` | The whole front end |
| `api/` | Login, session, sync and leaderboard endpoints |
| `lib/` | Scoring, sessions and database access |
| `test/run.js` | API tests against a stand-in for Codeforces |

## Deploy on Vercel

1. Import this repository in Vercel, keep the default settings and deploy.
2. In the project, open **Storage**, create a **Neon** Postgres database on the free plan and connect it. This adds `DATABASE_URL`.
3. In your Codeforces **API settings**, create an OAuth app with the redirect URL `https://YOUR-PROJECT.vercel.app/api/callback`.
4. In Vercel, open **Settings > Environment Variables** and add `CF_CLIENT_ID` and `CF_CLIENT_SECRET`.
5. Redeploy. The tables are created on first use.

Until steps 2 to 5 are done, the site works without login or the leaderboard.

## Test

```
npm install
TEST_DATABASE_URL=postgres://user:password@localhost/empty_test_db npm test
```

The tests wipe the `users` and `scores` tables, so use a separate database.

## Limits

- The topic comparison uses 13 to 20 sampled coders per rating band. It shows what they practise, not what caused their rating.
- Gym and team solves don't count towards the leaderboard.

Not affiliated with Codeforces.
