# MOSAIC

Money works better together.

Create a private group, set a savings goal, invite people and keep a shared record of payments. Split personal expenses equally, by amount or by percentage. See who owes whom and export a printable ledger or CSV.

**Development build.** Devnet SOL is for testing only. A group’s goal counts only approved off-chain contributions. Mainnet treasury balances are read-only. MOSAIC does not store wallet keys or move funds on your behalf.

## Screens
[Desktop landing](docs/screenshots/landing1440.png) · [Mobile landing](docs/screenshots/landing360.png) · [Cube burst](docs/screenshots/burst1440.png) · [Product guide](docs/screenshots/tour1440.png) · [Mobile guide](docs/screenshots/tour360.png)

### Test group
[Overview](docs/screenshots/overview1440.png) · [Activity](docs/screenshots/activity1440.png) · [Shared expenses](docs/screenshots/expenses360.png) · [Live market snapshot](docs/screenshots/treasury360.png)

## Saved local workspace
Use `npm.cmd run workspace` in PowerShell after installing dependencies. Open http://127.0.0.1:3002/how-it-works and choose a task. Sign in or register, then select, create or join a group. A single group opens directly. Records persist in the ignored data-preview directory. Temporary demo sessions and other local databases remain separate. Keep this process running, and stop it with Ctrl+C before restarting.

Owners can add a public Solana mainnet address in Settings for balance and transaction monitoring. Check devnet SOL payments under Contributions. Use [Activity](docs/activity.md) for filtered exports.

## Run locally
Use Node 26.13.1 and npm. From this directory run

On Windows PowerShell, use `npm.cmd ci` for the initial install and `npm.cmd run dev` for startup if PowerShell blocks npm.ps1. No execution policy change is needed.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 in a browser. The dev command builds the Next.js public pages and client assets and starts the local server, or prints the URL if MOSAIC is already running. Keep the server terminal open. Stop it with Ctrl+C and restart after source changes. For a separate production build use `npm run build` followed by `npm start`.

Choose **Sign up** in the header to create an account, then create a private group and set its goal. To try sharing, create two accounts in separate browser profiles. In Settings create a single-use invitation and enter it on the second account’s group page. Have one account report a payment and a different owner or treasurer approve it. Expenses are paid personally and reconciled separately.

The server creates a local PostgreSQL data directory at first start. Use only one process per volume. To create the local configuration, copy [.env.example](.env.example) to `.env` once. In PowerShell use `Copy-Item .env.example .env`. The local file is ignored by Git. The default public market endpoints require no credentials when accessible. COINGECKO_API_KEY selects Pro access. Never put secrets in browser code.

## Check changes
Install Chrome on Windows or run `npx playwright install --with-deps chromium` on Linux. Use `npm run gate` and `npm audit --audit-level=moderate`. Run `node --env-file-if-exists=.env scripts/live.mjs` for read-only provider checks. No real payment is initiated.

See [architecture](docs/architecture.md), [data model](docs/database-schema.md), [market data](docs/coingecko-integration.md), [payments](docs/solana-payments.md), [verification](docs/payment-verification.md), [treasury](docs/treasury-methodology.md), [privacy](docs/privacy.md), [security](docs/security.md), [tests](docs/testing.md), [deployment](docs/deployment.md) and [limitations](docs/known-limitations.md).

No project licence has been selected.
