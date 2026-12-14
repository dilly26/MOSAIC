# MOSAIC decisions · 2026-12-13
Isolate main under MOSAIC because the parent repository spans Downloads. Use npm and Node 26.13.1 with strict TypeScript. Embedded PostgreSQL (PGlite) supports a single server with persistent local storage without installing a database daemon. All access goes through server membership checks. Use private groups only.
## Payments, reporting and privacy
Native SOL requests fix lamports on devnet. Confirmation requires an independent finalized response and a single-use event. Mainnet treasury reads never credit test payments. Prefer public CoinGecko and GeckoTerminal endpoints when no Pro key is installed. Skip stale prices for allocations.

Use largest remainders with stable member ordering. Personal expenses affect debts separately from savings progress. Require a different manager to approve a report. Re-encode receipts before storage inside the membership boundary.

## Rendering and release
Server-rendered HTML limits data exposure. CSS 3D uses transformed faces with an SVG fallback and no persistent script render loop. CI pins action hashes. No licence or hosting plan has been selected.

The landing page uses the existing CSS tile geometry and adds a staggered burst. The animation pauses outside the viewport, has a manual pause control and respects reduced motion. The group overview continues to map tile colours to approved progress.

Next.js exports public pages. The original Node service keeps private group rendering, session checks and writes on the same origin and uses the existing data volume. This keeps provider keys and financial records out of the Next.js export.

The landing sculpture uses CSS perspective, nonuniform tile scaling and staggered timing. The assembled sculpture approaches the viewer, retreats during the burst and returns to its original shape before each loop.

## Saved workspace
The previous temporary preview uses an in-memory database and the old local data directory has a reported checkpoint fault. Preserve both. The workspace command uses a separate development-only PGlite directory and cookie. While the local preview shares the static guide, guide actions can open the saved workspace. Standard builds keep navigation on the current origin.

Mainnet activity is read-only. A transaction involving the treasury can include fees, rent or unrelated transfers. It cannot credit a request. Devnet reference discovery still requires the same exact independent verification as manual signature entry.

## Private records and local workspaces
Use port 3003 with a separate cookie and data-local directory for the revised build. Preserve older preview directories. Encrypt sensitive fields at the application layer while retaining ledger indexes. Production must use an external data key and encrypted storage. Keep repository updates manual by user request.

## 15 December 2026 · Proxy identity
Keep socket-based limits by default. For a single verified production ingress, allow one explicit peer to supply one client address. Never treat arbitrary forwarded chains as client identity. Reject missing and malformed addresses from the configured peer on application routes.
