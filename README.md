# Purchase Discipline

Personal web app. Nuxt (SPA + server routes) on Vercel, Google Sheets as the database.
All calculations live in `shared/calc.ts` (ported from the spreadsheet formulas).

## Run it locally

1. Install Node 20+ (`node -v`).
2. In this folder: `npm install`
3. Copy `.env.example` to `.env` and fill the five values:
   - `SHEET_ID`: the long id in the Google Sheet URL
   - `GOOGLE_CLIENT_EMAIL` / `GOOGLE_PRIVATE_KEY`: `client_email` / `private_key` from the service-account JSON key
   - `APP_PASSWORD`: your login password (make it long)
   - `SESSION_SECRET`: any random 32+ character string
4. `npm run dev`, then open http://localhost:3000
5. `npm test` runs a quick check of the calculation rules.

The Sheet must be shared (Editor) with the service-account email.

## Deploy free on Vercel

1. Create an empty GitHub repo and push this folder (`.env` is git-ignored).
2. vercel.com > Add New > Project > import the repo (Nuxt is detected automatically).
3. Before deploying, add the same five environment variables.
4. Deploy. Open the URL, log in, and on your phone use "Add to Home screen".

## Where things are edited

- Transactions, Wishlist, Playtime: in the app.
- Salary history, caps, limits, cooling-off days, credit tiers: edit the `Salary`, `Settings`
  and `CreditTiers` tabs in the Google Sheet directly. Reload the app to see changes.

## Known limits (by design, v1)

- Deleting a row clears it in the Sheet (blank rows are ignored). Real row removal needs a batchUpdate.
- Login has a flat delay on wrong passwords but no rate limiting. Use a long password.
- Every page load reads the whole Sheet (one API call). Fine for one person.
