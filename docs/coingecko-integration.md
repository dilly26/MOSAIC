# Market data
Server-only GET requests use the public api.coingecko.com/api/v3 root for [price](https://docs.coingecko.com/reference/simple-price) with ids solana,usd-coin, USD and last_updated_at, and [seven-day history](https://docs.coingecko.com/reference/coins-id-market-chart) with solana and USD. Cache for one and ten minutes respectively.

[Pool data](https://api.geckoterminal.com/docs/index.html) uses api.geckoterminal.com/api/v2/networks/solana/tokens/{USDC mint}/pools for five minutes. When configured, the [Pro header](https://docs.coingecko.com/reference/authentication) x-cg-pro-api-key is restricted to pro-api.coingecko.com/api/v3 with the onchain prefix for [pools](https://docs.coingecko.com/reference/top-pools-contract-address). Redirects are rejected.

Concurrent calls share promises. Six-second timeout. HTTP 429 pauses calls for a minute. User refresh retries. Validate prices, provider timestamps, historical pairs and pool reserves separately. Missing responses stay unavailable. Source links accompany the display. Confirm plan and display rights before production.

## Group outcome
Treasury compares the estimated USD value of supported Solana balances with the group's USD target. The comparison requires complete SOL and USDC balances and fresh CoinGecko prices for any nonzero holdings. Other group currencies retain their own goal units. The comparison never posts to the ledger.

## Sharing and integrations
The current publishing options are a permission-checked CSV and printable group ledger. The next integration should be an owner-approved, revocable summary with explicit fields, expiry and a preview before sharing. Keep receipts, member names and wallet addresses private by default. If groups need automation, start with scoped outbound notifications for approved contributions and settled expenses. Keep market retrieval separate from publishing and cache provider data within the applicable plan limits.
