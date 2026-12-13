# Verification
Run npm ci, npm run gate and npm audit --audit-level=moderate. The gate checks common secret formats, YAML parsing, README paths, Biome lint and formatting, strict TypeScript, unit tests, isolated PGlite and provider integration tests, production bundling and Playwright. Browser tests use a disposable database and no live market data. Test images go to test-results.

Review landing, overview, expenses, payments, activity, treasury and settings at 360×800, 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. Inspect keyboard navigation, labels, overflow, QR readability, reduced motion and fallback. The CSS sculpture uses no WebGL resources. Original geometry and the mark are in src/client/tiles.ts and public/mark.svg. Icons come from Lucide.

Set LIVE_READS=1 only for the optional browser run with genuine provider traffic. Use scripts/live.mjs for read-only smoke checks. For an authorised wallet test create a new devnet request, approve a test transfer in the wallet and check finality. Re-submit the signature and inspect the ledger for a single credit. Never automate real-money transfers. See PROJECT_STATUS.md for results.

Guide regression covers task selection, signing up with an intended destination, and opening settings for a single group. Activity filters are tested in Chrome and against CSV content in isolation. Devnet lookup uses isolated RPC contracts. Read-only mainnet history tests cover identity, failed transactions, stale detail mismatches, missing responses and exact net amounts.
