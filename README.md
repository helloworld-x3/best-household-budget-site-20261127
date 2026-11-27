# HomeLedger — a household budget site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/helloworld-x3/best-household-budget-site-20261127/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/helloworld-x3/best-household-budget-site-20261127/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site that runs entirely offline from static files: no account, no server, no network requests. One household's November 2026 budget, with real figures and every control working.

- **Dashboard** — income, spending, what is left over, savings rate, biggest categories, recent transactions, overdue bills.
- **Transactions** — every dollar in and out, searchable, filterable by category and sortable by date or amount; add a transaction or delete one and the totals update everywhere.
- **Budgets** — a monthly limit per category with live progress and a percentage; click a category to see its transactions, set a new limit and the bar moves at once.
- **Goals** — savings goals with progress and an estimate of how many months each one needs at November's pace; add money to a goal or start a new one.
- **Reports** — six months of spending as a trend chart, November broken down by category, daily average, biggest day, and the biggest single expenses.
- **Bills** — recurring bills in due-date order; mark one paid or unpaid, or add a bill of your own.

Data is stored in the browser's localStorage, so the household's own edits survive a refresh and never leave the device.

## Run it

Serve `app/` with any static server and open `index.html`, for example:

```sh
cd app && python3 -m http.server 8080
```

## Hand it in

`main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=w8166223&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · built for the best household budget site bounty</sub>
