# Market data
Server-only GET requests use the public api.coingecko.com/api/v3 root for [price](https://docs.coingecko.com/reference/simple-price) with ids solana,usd-coin, USD and last_updated_at, and [seven-day history](https://docs.coingecko.com/reference/coins-id-market-chart) with solana and USD. Cache for one and ten minutes respectively.

[Pool data](https://api.geckoterminal.com/docs/index.html) uses api.geckoterminal.com/api/v2/networks/solana/tokens/{USDC mint}/pools for five minutes. When configured, the [Pro header](https://docs.coingecko.com/reference/authentication) x-cg-pro-api-key is restricted to pro-api.coingecko.com/api/v3 with the onchain prefix for [pools](https://docs.coingecko.com/reference/top-pools-contract-address). Redirects are rejected.

Concurrent calls share promises. Six-second timeout. HTTP 429 pauses calls for a minute. User refresh retries. Validate prices, provider timestamps, historical pairs and pool reserves separately. Missing responses stay unavailable. Source links accompany the display. Confirm plan and display rights before production.

## Group outcome
Treasury estimates supported SOL and USDC holdings with fresh prices. Incomplete coverage is labelled. Its SOL chart reports the change between the first and last available samples and labels both times. Wallet values are independent of optional savings goals. Receipt review uses the latest available SOL observation at or before the finalized transfer time, at most one hour earlier, from the existing seven-day history. Older or missing prices remain unavailable. No market value verifies a payment or posts to the ledger.

## Sharing and integrations
The current publishing options are a permission-checked CSV and printable group ledger. The next integration should be an owner-approved, revocable summary with explicit fields, expiry and a preview before sharing. Keep receipts, member names and wallet addresses private by default. If groups need automation, start with scoped outbound notifications for approved contributions and settled expenses. Keep market retrieval separate from publishing and cache provider data within the applicable plan limits.
