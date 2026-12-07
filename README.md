# BIX Ledger

Financial dashboard for the BIX Tecnologia front-end challenge. It signs a reviewer in, then lets them slice 50,000 BRL transactions by date, account, industry and state. Summary cards, both charts and the history table all read the same filtered set.

## Demo account

| | |
| --- | --- |
| Username | `diego.domingues` |
| Password | `Bix@2026` |

These are the fallbacks in `src/lib/auth.ts`. Override them with `DEMO_USERNAME` and `DEMO_PASSWORD` (see `.env.example`). The sign-in page prints whichever pair is active, and **Fill demo account** copies them into the form.

A second account is optional. Set both `REVIEWER_USERNAME` and `REVIEWER_PASSWORD`. There are no fallback values: if either variable is missing or empty, sign-in stays as it is today and only the demo account works. The sign-in page never prints the reviewer pair. The session records the username that signed in (`sub` on the cookie).

| Variable | Role |
| --- | --- |
| `DEMO_USERNAME` | Demo username. Falls back to `diego.domingues`. Printed on the sign-in page. |
| `DEMO_PASSWORD` | Demo password. Falls back to `Bix@2026`. Printed on the sign-in page. |
| `REVIEWER_USERNAME` | Reviewer username. Used only when `REVIEWER_PASSWORD` is set as well. Not printed on the sign-in page. |
| `REVIEWER_PASSWORD` | Reviewer password. Used only when `REVIEWER_USERNAME` is set as well. Not printed on the sign-in page. |
| `AUTH_SECRET` | HMAC key for the session cookie. Without it, the cookie is signed with the development fallback in the source. |

Set `AUTH_SECRET` to a long random string before deploying.

## How pending is defined

The extract has no status field. A transaction is **pending** when its calendar date in `America/Sao_Paulo` falls on or after the start of a 7-day window that ends on the newest date in the file.

That newest date is the horizon: **30 Nov 2023**. The pending window is **24 Nov 2023 through 30 Nov 2023**, inclusive. Anything dated later than the horizon would be pending too. The file ends in November 2023, so the wall clock is the wrong reference: by 2026 every row would look settled and the pending card would always be zero.

Pending amounts are withheld from settled income, settled expenses and balance. They still show up in the history with a Pending badge, and in the monthly bars, because those bars describe activity rather than what has settled. The balance line counts settled transactions only, so its last point matches the Balance card. The same sentence is rendered under the cards.

## Installation

Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The root path sends you to sign-in, or to the dashboard if the session cookie is still valid.

Optional environment file:

```bash
cp .env.example .env.local
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | `next lint` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit and component tests |

## Architecture

Next.js 15 App Router, TypeScript, React Server Components. Styling is styled-components v6. Type is Montserrat. The overview card uses Framer Motion and turns motion off when `prefers-reduced-motion` is set. The App Router registry lives in `src/components/registry.tsx`: a client `ServerStyleSheet` plus `useServerInsertedHTML`, which is what the Next.js docs require so client components do not flash unstyled HTML. `compiler.styledComponents` is on in `next.config.ts` so server and client class names match.

```
src/middleware.ts          session gate and filter cookie
src/app/login              sign-in page
src/app/dashboard          shell, page, loading and error UI
src/app/api/auth           login and logout routes
src/lib/money.ts           "5565" -> 5565 cents
src/lib/dates.ts           Sao Paulo calendar and pending window
src/lib/normalize.ts       raw rows -> domain transactions
src/lib/aggregate.ts       cards, chart series, one page of history
src/lib/dataset.ts         read the file once, cache the small payload
src/lib/auth.ts            HMAC session token
data/transactions.json     the extract, unchanged
```

The sidebar exists only in `src/app/dashboard/layout.tsx`. On a wide screen it can collapse to an icon rail; that choice is stored in `localStorage` under `bix-sidebar` and starts expanded. Sign-in uses the root layout and has no navigation chrome. Home returns to `/dashboard`. Logout clears the httpOnly session cookie.

A sun or moon button in the dashboard header switches the page between the light theme, which is the default, and the earlier dark canvas. The choice is stored in `localStorage` under `bix-theme`. Sign-in stays on the light page and does not read that setting.

### Session

`POST /api/auth/login` checks the demo account, and the reviewer account when both reviewer variables are set, then sets `bix_session`. The value is `payload.signature`, HMAC-SHA256 over a base64url JSON body `{ sub, exp }`, expiring after 7 days. `sub` is the username that signed in. The cookie is httpOnly, SameSite=Lax, and Secure in production.

`src/middleware.ts` verifies that token before `/dashboard` renders and redirects anonymous requests to `/login?next=...`. The dashboard layout checks the cookie again before any transaction data is read. A bad or expired token is treated as signed out. Login redirects an existing session back to `next` only when that path stays on this origin.

### Data and caching

`data/transactions.json` is read with `fs` on the server and normalized once per process (`globalThis`). The parsed list is about 11 MB and above the Next.js data-cache item limit, so it is not put in `unstable_cache`. What is cached, for one hour, is the aggregated response for a given filter query: four totals, about two years of monthly series, the option lists, and ten table rows.

The browser never receives the 50,000 rows. The history table is paged on the server (`page` in the query string, 10 rows at a time). Amounts stay in integer cents until they are formatted as BRL.

### Filters

The query string is the source of truth: `from`, `to`, repeated `account`, `industry` and `state`, and `page`. Changing a filter replaces the URL, the server recomputes, and cards, charts and the table render the new payload. An empty value means "all".

Three copies keep that choice after a reload or a visit to bare `/dashboard`:

1. The URL itself.
2. `localStorage` key `bix-filters`. A `beforeInteractive` script in the root layout restores it before paint when the dashboard URL has no query. A client effect does the same after a client-side navigation to `/dashboard`.
3. An httpOnly cookie `bix_filters`, written by middleware when the query is at most 3,500 characters. The dashboard page redirects to that query when the URL is empty, which works even if JavaScript does not. Larger queries skip the cookie (an account list can get long) and rely on the URL plus `localStorage`. Clear filters navigates to `?reset=1`, which deletes the cookie and the saved query.

## Charts

- **Overview.** A white metric card, the same width as the summary row. The menu switches income, expenses, and settled balance for the latest nine months in the current filter (or fewer, when the filter is shorter). Income and expenses include pending activity; the balance series is the running settled total, so its headline matches the Balance card when the filter reaches the latest month. The chip compares that window with the previous window of the same length, and is omitted when the change is missing or would display as zero. Bars grow in on load and again when the metric changes.
- **Stacked bar, monthly.** Income stacks above zero and expenses stack below zero (`stackOffset="sign"`), one color per industry. Pending activity is included.
- **Line.** Cumulative settled balance by month. The last point equals the Balance card.

Recharts draws both. The chart bundle is loaded on the client only.

## Decisions

- **Next.js 15, with `middleware.ts`.** Next.js 16 renames that file to `proxy.ts`. The brief asks for the session to be checked in middleware, so the project stays on 15, where that filename is the supported API.
- **Headless Radix (dialog, popover, tooltip) plus styled-components.** Radix does not ship its own CSS-in-JS runtime, so it does not fight the required styling setup. There is no second design system.
- **Integer cents and `America/Sao_Paulo`.** `"5565"` means 5565 cents (R$ 55.65). Calendar days use Sao Paulo so a late UTC timestamp does not fall on the next date. Formatting uses `en-US` with currency `BRL` (`R$1,234.56`) because the interface is in English.
- **Pending is a window on the file horizon**, documented above, instead of "date is in the future" relative to today.
- **Server aggregation instead of sending the extract to the browser.** Filtering 50,000 normalized rows in the Node process is cheap next to downloading them.

## Tests

Vitest covers amount parsing, the pending window, filter query round-trips (including names that contain `&`), aggregation (settled vs pending, stacked months, paging), session tokens, the optional reviewer account, and two components: the sign-in form and the summary cards. `src/lib/dataset-file.test.ts` reads `data/transactions.json` and checks the horizon, the row count and the first record so the extract cannot drift unnoticed.

## Deploying to Vercel

Import the repository. Framework preset: Next.js. No database and no extra build command.

Set `AUTH_SECRET`, and set `DEMO_USERNAME` / `DEMO_PASSWORD` if they should differ from the fallbacks. Set both `REVIEWER_USERNAME` and `REVIEWER_PASSWORD` to add a second login that the sign-in page does not display. Leave either reviewer variable empty to keep the single demo account. The JSON file ships with the deployment and is read from disk at runtime. The first request on a cold instance parses the file; later requests reuse the process cache and the aggregated data cache.

The app sends `robots: noindex` because the sign-in page shows the demo password.

## Data notes

`data/transactions.json` is the attached extract, copied byte for byte. Do not edit it.

- 50,000 rows, 10 Nov 2021 through 30 Nov 2023 (Sao Paulo dates).
- `amount` is a digit string of cents. There is no decimal separator.
- `transaction_type` is `deposit` (income) or `withdraw` (expense).
- `currency` is `brl` on every row.
- 103 accounts, 10 industries, 26 US state codes (where the company is incorporated).
