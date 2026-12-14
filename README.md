# MOSAIC

Money works better together.

Track a shared trip, household or club budget. Invite people to a private group, split expenses and check a shared payment record before counting it twice.

**Development build.** Devnet SOL is for testing only. A group’s goal counts only approved off-chain contributions. Mainnet treasury balances are read-only. MOSAIC does not store wallet keys or move funds on your behalf.

## Start here
Use Node 26.13.1 and npm. In a clean checkout run the following commands. In Windows PowerShell use `npm.cmd` if script execution is restricted.

```sh
npm ci
npm run local
```

Open http://127.0.0.1:3003/how-it-works and keep the terminal open. This workspace uses data-local. Open Account to save a one-time recovery code. See [storage and key management](docs/deployment.md) before backing up data.

## How CoinGecko API is used
Treasury values supported SOL and USDC balances in USD, shows how SOL moved between timestamped samples and lists separate pool reserves. Missing or stale prices never become a zero balance. A verified devnet receipt can show the last available SOL market observation within the hour before the transfer. That price is for context only. [Data provided by Coingecko](https://www.coingecko.com/) · [On-chain data provided by GeckoTerminal](https://www.geckoterminal.com/).

## How Solana is used
The mainnet wallet is read-only. Test payments use native SOL on devnet with a unique request reference. The server checks the finalized transfer, exact amount, destination, reference and time window. A wallet response alone cannot credit the group. See [payment checks](docs/payment-verification.md).

## December 2026 additions
The saved workspace adds guided navigation, optional savings goals, QR scanning and a receipt checker. In Activity, expand **Record ID** to download an original PNG. Another member can use **Scan receipt** to check it against the same group. Manual expense, settlement and contribution records do not establish a bank transfer. A Viewer can review transactions and check files without creating payments or exporting the ledger.

## Quick walkthrough
1. Open the sample trip and compare approved contributions with expenses.
2. Review a pending report, expand an expense breakdown and open its record in Activity.
3. Download the signed file and check it from the second account. Then explore Treasury and the devnet request form without sending funds.

![Group overview](docs/screenshots/current-overview1440.png)
![Shared expenses](docs/screenshots/current-expenses360.png)
![Activity](docs/screenshots/current-activity1440.png)
![Treasury](docs/screenshots/current-treasury360.png)

### Practice with two accounts
With the local app running, use `npm.cmd run demo` once in a second terminal. Open the private, Git-ignored `.env.demo` file in your editor for both logins. It contains plaintext test passwords. Keep it private, never reuse them, and do not add real financial data to the demo group. The command refuses to overwrite the file. If interrupted, check the saved accounts for partial setup.

Log in as the owner in one window and the member in a private window. Use the guide to review a pending contribution, report the open request, try different splits and download Activity. The sample entries are off-chain and requests expire after 30 days. No wallet is linked. Use only your own public address for read-only treasury tracking and only devnet funds for testing SOL.

### QR payments and savings goals
In Contributions, open Test a SOL payment to scan a public recipient address or enter it by hand. Enter the exact SOL amount and create a devnet request. Group members can use Scan payment QR with the camera or a saved image, then review the matching request and approve payment in their wallet. Use devnet only. Check payment asks the server to verify the transfer.

Goals are optional. The owner can set a goal from Overview or clear the amount in Settings to remove the target and its date. Received counts approved contributions. Paid totals recorded shared expenses. Both exclude reversed entries, test transfers and wallet holdings. New demos start without a goal unless you specify one, for example `npm.cmd run demo -- 750`.

## Other local modes
Use `npm.cmd run workspace` in PowerShell after installing dependencies. Open http://127.0.0.1:3002/how-it-works and choose a task. Sign in or register, then select, create or join a group. A single group opens directly. Records persist in the ignored data-preview directory. Temporary demo sessions and other local databases remain separate. Keep this process running, and stop it with Ctrl+C before restarting.

Owners can add a public Solana mainnet address in Settings for balance and transaction monitoring. Check devnet SOL payments under Contributions. Use [Activity](docs/activity.md) for filtered exports.

Alternatively `npm run dev` uses http://localhost:3000 by default and a separate data directory. Stop with Ctrl+C and restart after source changes. See [deployment](docs/deployment.md) for production builds and required secrets.

Choose **Sign up** in the header to create an account, then create a private group and set its goal. To try sharing, create two accounts in separate browser profiles. In Settings create a single-use invitation and enter it on the second account’s group page. Have one account report a payment and a different owner or treasurer approve it. Expenses are paid personally and reconciled separately.

The server creates a local PostgreSQL data directory at first start. Use only one process per volume. To create the local configuration, copy [.env.example](.env.example) to `.env` once. In PowerShell use `Copy-Item .env.example .env`. The local file is ignored by Git. The default public market endpoints require no credentials when accessible. COINGECKO_API_KEY selects Pro access. Never put secrets in browser code.

## Check changes
For a hosted installation, follow the [Oracle Cloud deployment and rollback guide](docs/oracle-launch.md).

Install Chrome on Windows or run `npx playwright install --with-deps chromium` on Linux. Use `npm run gate` and `npm audit --audit-level=moderate`. Run `node --env-file-if-exists=.env scripts/live.mjs` for read-only provider checks. No real payment is initiated.

See [architecture](docs/architecture.md), [data model](docs/database-schema.md), [market data](docs/coingecko-integration.md), [payments](docs/solana-payments.md), [verification](docs/payment-verification.md), [treasury](docs/treasury-methodology.md), [privacy](docs/privacy.md), [security](docs/security.md), [tests](docs/testing.md), [deployment](docs/deployment.md) and [limitations](docs/known-limitations.md).

No project licence has been selected.
