# MOSAIC

Split a trip bill, see who has paid and check a receipt before counting it twice.

[Open MOSAIC](https://132.226.187.41/) · [Watch the 2:12 demo](https://youtu.be/Wud0SoY_rBw) · [How it works](https://132.226.187.41/how-it-works)

## Try it with friends

1. [Create an account](https://132.226.187.41/register) or [log in](https://132.226.187.41/login). Start a private group and set an optional savings goal.
2. Invite a friend from **Settings**. In **Expenses**, split a bill equally, by amount or by percentage.
3. Open **Activity** and expand **Record ID** to download a signed receipt. Another group member can use **Scan receipt** to check the file.

Only approved contributions count toward the goal. Recording a payment in MOSAIC does not transfer money.

![Group overview showing contributions and expenses](docs/screenshots/current-overview1440.png)

| Split an expense | Check the treasury |
| --- | --- |
| ![Expense breakdown](docs/screenshots/current-expenses360.png) | ![Treasury prices and pools](docs/screenshots/current-treasury360.png) |

## How CoinGecko API is used

**Treasury** uses CoinGecko prices to show the dollar value of SOL and USDC, chart SOL price changes and display pool reserves separately. A verified test receipt can show the latest SOL price observed in the hour before payment.

[Data provided by CoinGecko](https://www.coingecko.com/) · [On-chain data provided by GeckoTerminal](https://www.geckoterminal.com/)

## How Solana is used

Track a public mainnet address in read-only mode. To try a payment, scan a QR request and approve it in your wallet using **devnet SOL only**. MOSAIC checks the finalized transfer, amount, recipient, reference and time window. Test payments stay separate from group savings.

## Run locally

Install Git, Node.js 26.13.1 and npm. The default setup uses public market data. See [.env.example](.env.example) for optional configuration.

~~~sh
git clone https://github.com/dilly26/MOSAIC.git
cd MOSAIC
npm ci
npm run local
~~~

Open [MOSAIC on your computer](http://127.0.0.1:3003/how-it-works). Leave the terminal running.

### Try a sample trip with two accounts

In a second terminal, run `npm run demo` once from the MOSAIC folder. Open `.env.demo` in that folder and use the values after `=` on the [local login page](http://127.0.0.1:3003/login).

| Account | Username field | Password field |
| --- | --- | --- |
| Owner | `OWNER_USERNAME` | `OWNER_PASSWORD` |
| Member | `MEMBER_USERNAME` | `MEMBER_PASSWORD` |

Sign in as the owner in one window and the member in a private window. Report a contribution as the member, then review it as the owner. These logins work only on your computer. Keep `.env.demo` private.

## Added since 1 December 2026

The shared workspace added guided setup, optional savings goals, QR payment requests and signed receipt verification.
