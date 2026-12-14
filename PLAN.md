# MOSAIC --- Master Execution Plan

**Product:** MOSAIC\
**Tagline:** Money works better together.\
**Document purpose:** Complete implementation, testing, debugging,
release and launch roadmap.\
**Current status:** In progress. Local gate passed. External release checks blocked. See PROJECT_STATUS.md.
**Companion instructions:** `AGENTS.md`\
**Progress record:** `PROJECT_STATUS.md`

------------------------------------------------------------------------

# 0. How to execute this plan

## 15 December 2026 handoff

- [x] Publish the tested development revision 6cd42e5 to GitHub main without demo media and verify the remote commit.

- [x] Verify the 131.72-second recording, prepare timed narration and subtitle cues and keep demo media outside the checkout.
- [x] Resolve five lint warnings, test proxy address handling, and rerun the full gate with live reads after a clean install.
- [x] Prepare the Oracle operator guide for private rehearsal and production checks.
- [ ] Verify a funded devnet payment, then complete release review. Public hosting and video publishing are owner-managed.

## 14 December 2026 review

- [x] Check the 20 supplied links and separate optional tools from required product behavior.
- [x] Verify read-only Viewer access, signed record exchange and repeat checks in Chrome.
- [x] Check provider credit, distinct Solana pool links and historical pricing with live reads. Refresh the four README screenshots and record a local demo.
- [x] Refresh the saved local workspace and check guide destinations with the existing Owner and Viewer accounts.
- [ ] Verify a funded devnet transfer and receipt, complete release review and verify the hosted application before declaring launch.

## 0.1 Rules

1.  Read `AGENTS.md`, this plan and `PROJECT_STATUS.md` before making
    changes.
2.  Inspect the workspace and protect unrelated work.
3.  Build MOSAIC in a separate project directory.
4.  Use current official CoinGecko and Solana documentation.
5.  Do not assume credentials or deployment access exist.
6.  Do not fabricate prices, transactions, users, test results or launch
    status.
7.  Keep all financial calculations exact.
8.  Verify each stage before marking it complete.
9.  Update this plan and `PROJECT_STATUS.md` after each phase.
10. Continue with independent tasks when an external dependency blocks
    one workstream.
11. Ask the user only for genuinely necessary permissions, credentials
    or irreversible decisions.
12. Do not publish, deploy, purchase, provision or alter external
    infrastructure without authorisation.

## 0.2 Status notation

-   `[ ]` Not started.
-   `[-]` In progress.
-   `[x]` Completed and verified.
-   `[!]` Blocked by external dependency.
-   `[~]` Deferred with reason.

Every `[x]` requires evidence: test name, command output summary,
screenshot path, migration result, endpoint smoke test, commit hash or
verified URL.

## 0.3 Required root files

-   `AGENTS.md`
-   `PLAN.md`
-   `PROJECT_STATUS.md`
-   `DECISIONS.md`
-   `README.md`
-   `.env.example`
-   `.gitignore`

## 0.4 Product identity

Present MOSAIC as an independent, standalone product. Do not include
outside promotional branding, third-party names, award information or
promotional copy in the product, source code, public README, metadata,
screenshots or commit messages.

CoinGecko must be attributed as a technical data provider where its data
is displayed. Do not imply endorsement.

------------------------------------------------------------------------

# 1. Product definition and boundaries

## 1.1 Product vision

MOSAIC is a collaborative money-management and payment-coordination
platform for students, households, families, friends, clubs,
communities, NGOs, freelancers and small businesses.

It allows groups to: - Create shared goals and groups. - Invite members
and assign roles. - Request contributions. - Accept supported Solana
token payments. - Independently verify on-chain payments. - Record cash,
bank and other off-chain contributions separately. - Create and split
expenses. - Calculate balances and settlements. - Maintain an auditable
Collective Money Ledger. - View treasury assets and CoinGecko market
context. - Export financial records.

Crypto is an optional payment rail, not a barrier to basic group
management.

## 1.2 Core differentiator

The Collective Money Ledger links: - Group and purpose. - Contribution
request. - Requested amount and currency. - Token mint and exact
quantity where applicable. - Recipient wallet. - Unique payment
reference. - Transaction signature. - Independent on-chain
verification. - CoinGecko reference valuation and timestamp where
available. - Contribution record. - Expenses, adjustments, reversals and
settlements.

The interface must distinguish: - On-chain verified. - Pending. -
Self-reported off-chain. - Approved off-chain. - Indicative market
valuation. - Estimated conversion value, if implemented.

A reference price is not cash or guaranteed executable value.

## 1.3 Non-goals

MOSAIC is not a trading bot, token-picking service, custodial wallet,
lending service, automatic swap engine or guarantee of market stability,
returns or liquidity.

------------------------------------------------------------------------

# 2. Phase overview

  -----------------------------------------------------------------------
  Phase                   Workstream              Exit gate
  ----------------------- ----------------------- -----------------------
  0                       Workspace and           Safe isolated workspace
                          credential audit

  1                       Product research and    Product scope and user
                          requirements            journeys documented

  2                       Architecture, schema    Technical design ready
                          and threat model

  3                       Repository and          Reproducible local
                          development environment setup

  4                       Design system and       Responsive main screens
                          frontend shell

  5                       Database,               Secure multi-user
                          authentication and      foundation
                          permissions

  6                       Groups, ledger,         Correct group finance
                          expenses and settlement workflows

  7                       CoinGecko integration   Real data and
                                                  provenance

  8                       Solana wallet and       Real payment request
                          payments                and verification

  9                       Treasury intelligence   Accurate, sourced
                                                  treasury view

  10                      Full application        Core user journeys work
                          integration             end to end

  11                      Security, privacy,      Review passed or
                          accessibility and       findings documented
                          performance

  12                      Full testing and        Release quality gates
                          debugging               pass

  13                      Production packaging    Production build and
                          and deployment          live checks

  14                      GitHub release and push Verified commit pushed
                                                  to correct repository

  15                      Product documentation   Complete handover
                          and demo assets         package

  16                      Final launch            Live application
                          verification            smoke-tested
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 3. Phase 0 --- Workspace and credential audit

**Objective:** Establish a safe, reproducible environment.

-   [x] Inspect current working directory.
-   [x] Inspect existing Git repositories and status.
-   [x] Identify and protect unrelated projects.
-   [x] Check OS and CPU architecture.
-   [x] Check Node.js version.
-   [x] Check package managers.
-   [x] Check Git version.
-   [x] Check Docker availability.
-   [x] Check PostgreSQL availability.
-   [x] Check browser automation availability.
-   [x] Check available Codex tools and relevant MCP integrations.
-   [x] Check for CoinGecko credentials without printing values.
-   [x] Check for Solana RPC credentials without printing values.
-   [x] Check for database credentials without printing values.
-   [x] Check GitHub CLI authentication without printing tokens.
-   [x] Check deployment access without exposing credentials.
-   [x] Create a new isolated MOSAIC project directory.
-   [x] Record findings and blockers.

**Deliverables:** `PROJECT_STATUS.md`, `DECISIONS.md`, isolated
workspace.

**Gate:** No unrelated work overwritten; no secrets exposed; missing
access documented.

------------------------------------------------------------------------

# 4. Phase 1 --- Product research and requirements

**Objective:** Confirm the product solves a real everyday problem.

-   [ ] Research student/shared accommodation use cases.
-   [ ] Research family and household use cases.
-   [ ] Research group travel and event use cases.
-   [ ] Research clubs and associations.
-   [ ] Research community organisations and NGOs.
-   [ ] Research freelancers and small businesses.
-   [ ] Review comparable products to identify gaps, not copy them.
-   [ ] Validate the Collective Money Ledger differentiator.
-   [x] Define the first-release primary user journey.
-   [x] Define supported currencies and initial token scope.
-   [x] Define privacy model.
-   [ ] Define non-goals.
-   [ ] Validate working product name and obvious brand conflicts.
-   [x] Record product decisions.

**Deliverables:** - `docs/product-research.md` -
`docs/product-requirements.md` - `DECISIONS.md`

**Gate:** Target users, problem, differentiator and first-release scope
are clear.

------------------------------------------------------------------------

# 5. Phase 2 --- Technical research and architecture

**Objective:** Verify all integration assumptions before coding.

## CoinGecko research

-   [ ] Read current endpoint overview.
-   [ ] Read on-chain API documentation.
-   [ ] Read REST/WebSocket documentation.
-   [ ] Read authentication instructions.
-   [ ] Verify plan access for each intended endpoint.
-   [ ] Verify exact request and response schemas.
-   [ ] Verify network identifier requirements.
-   [ ] Verify attribution requirements.
-   [ ] Identify relevant token price endpoint.
-   [ ] Identify historical price endpoint.
-   [ ] Identify token info endpoint.
-   [ ] Identify pools/liquidity endpoint.
-   [ ] Identify trades endpoint.
-   [ ] Identify OHLCV endpoint.
-   [ ] Investigate holders and wallet endpoints only if relevant and
    supported.

## Solana research

-   [ ] Read current Solana Pay specification.
-   [ ] Read current wallet integration documentation.
-   [ ] Check maintained wallet libraries.
-   [ ] Check SPL Token and Token-2022 handling.
-   [ ] Verify RPC transaction parsing and confirmation rules.
-   [ ] Define safe devnet testing.
-   [ ] Define payment-reference matching.

## Architecture tasks

-   [x] Define frontend/backend boundaries.
-   [x] Define database and migration approach.
-   [x] Define authentication.
-   [x] Define group roles.
-   [x] Define payment state machines.
-   [x] Define ledger model.
-   [x] Define exact amount representation.
-   [x] Define CoinGecko service contract.
-   [x] Define Solana verification service contract.
-   [x] Define data provenance model.
-   [ ] Define threat model.
-   [ ] Define tests and release gates.

**Deliverables:** - `docs/architecture.md` - `docs/database-schema.md` -
`docs/security.md` - `docs/payment-verification.md` -
`docs/treasury-methodology.md`

**Gate:** No unverified endpoint or wallet assumption is treated as
fact.

------------------------------------------------------------------------

# 6. Phase 3 --- Repository and environment setup

**Objective:** Create a reproducible development foundation.

-   [x] Initialise Git repository.
-   [x] Choose one package manager.
-   [x] Pin runtime version.
-   [x] Install compatible stable dependencies.
-   [ ] Commit lockfile.
-   [x] Configure TypeScript strict mode.
-   [x] Configure lint and formatting.
-   [x] Configure unit tests.
-   [x] Configure Playwright.
-   [x] Configure database migrations.
-   [ ] Create `.gitignore`.
-   [ ] Create `.env.example`.
-   [ ] Create environment validation.
-   [x] Create `AGENTS.md`.
-   [x] Copy this plan to root `PLAN.md`.
-   [x] Create `PROJECT_STATUS.md`.
-   [x] Create `DECISIONS.md`.
-   [x] Create minimal application shell.
-   [x] Verify clean install and local run.

Suggested environment variables, adapted to actual implementation:

``` env
NODE_ENV=development
APP_URL=http://localhost:3000

DATABASE_URL=
AUTH_SECRET=

COINGECKO_API_KEY=
COINGECKO_API_BASE_URL=

SOLANA_CLUSTER=devnet
SOLANA_RPC_URL=

STORAGE_URL=
STORAGE_SERVICE_KEY=
```

Never expose secrets through public frontend variables.

**Gate:** Clean install, local start, lint, typecheck, test runner and
production build all work.

------------------------------------------------------------------------

# 7. Phase 4 --- Design system and frontend foundation

**Objective:** Create a distinctive, accessible consumer interface.

-   [ ] Define product logo and visual identity.
-   [ ] Define typography.
-   [ ] Define colour tokens.
-   [ ] Define spacing and component dimensions.
-   [ ] Build buttons, forms, dialogs, cards, tables and status chips.
-   [x] Set up Lucide icon system.
-   [x] Build responsive navigation.
-   [x] Build separate Next.js home, how-it-works, login and signup pages with a cube composition that deforms, advances and retreats in depth, then reassembles. Include a pause control and centred wordmark.
-   [x] Build onboarding.
-   [x] Build overview shell.
-   [x] Build group workspace shell.
-   [x] Build payments shell.
-   [x] Build treasury shell.
-   [x] Build activity shell.
-   [x] Build settings shell.
-   [ ] Build loading, empty, error and partial-data states.
-   [ ] Implement semantic markup and keyboard focus.
-   [x] Create original MOSAIC Network 3D visual.
-   [ ] Create SVG/CSS fallback.
-   [x] Lazy-load 3D.
-   [x] Respect reduced-motion preferences.
-   [x] Test mobile and desktop.

**3D gate:** - \[ \] Represents actual group progress. - \[ \] Does not
block page load. - \[ \] Fallback works without WebGL. - \[ \] Resources
are disposed. - \[ \] Mobile performance acceptable. - \[ \] Accessible
textual equivalent exists.

**Gate:** Main screens render coherently at all target sizes.

------------------------------------------------------------------------

# 8. Phase 5 --- Database, authentication and permissions

**Objective:** Implement a secure multi-user foundation.

-   [x] Implement authentication.
-   [x] Implement profile creation.
-   [x] Create PostgreSQL schema and migrations.
-   [x] Implement groups.
-   [x] Implement group members.
-   [ ] Implement roles: Owner, Treasurer, Member, Viewer.
-   [ ] Implement secure invitations.
-   [x] Hash invitation tokens.
-   [x] Implement expiry and revocation.
-   [ ] Enforce permissions server-side.
-   [ ] Implement row-level security or equivalent.
-   [x] Test private group isolation.
-   [x] Test role restrictions.
-   [ ] Test public read-only data filtering.
-   [ ] Keep service credentials server-only.

**Gate:** Multi-user isolation and role tests pass.

------------------------------------------------------------------------

# 9. Phase 6 --- Collective Money Ledger and group workflows

**Objective:** Implement everyday group finance functionality.

## Group management

-   [x] Create/edit/archive group.
-   [x] Invite/join members.
-   [x] Assign roles.
-   [x] Configure base currency.
-   [ ] Configure target and date.
-   [ ] Configure privacy.
-   [ ] Configure optional treasury address.

## Contribution workflow

-   [x] Create contribution request.
-   [x] Store exact requested amount.
-   [x] Store currency and expiry.
-   [x] Link request to group and creator.
-   [x] Display request status.

## Off-chain contributions

-   [ ] Record cash/bank/other payment.
-   [x] Initial state `Reported` (self-reported).
-   [x] Treasurer review.
-   [ ] Approve/reject.
-   [ ] Preserve reviewer and timestamp.
-   [ ] Keep off-chain label visible.

## Expenses

-   [x] Create expense.
-   [x] Add description, category and date.
-   [x] Select participants.
-   [x] Equal split.
-   [x] Custom fixed split.
-   [x] Percentage split.
-   [x] Deterministic remainder allocation.
-   [x] Validate shares sum exactly.
-   [x] Add optional receipt.
-   [x] Calculate member balances.
-   [x] Calculate settlement suggestions.
-   [x] Record settlement separately.

## Ledger and reports

-   [x] Append ledger events.
-   [ ] Preserve history.
-   [ ] Use adjustment/reversal events.
-   [x] Build activity timeline.
-   [x] Export CSV.
-   [ ] Build printable report.
-   [ ] Keep currencies separate.
-   [x] Use exact arithmetic.

**Gate:** Group workflows and ledger tests pass.

------------------------------------------------------------------------

# 10. Phase 7 --- CoinGecko service

**Objective:** Make real market data power the product.

-   [ ] Verify API key and plan access.
-   [x] Implement server-side client.
-   [ ] Verify authentication header.
-   [ ] Implement token identity by mint/provider ID.
-   [x] Implement token prices.
-   [ ] Implement supported fiat reference conversion.
-   [x] Implement historical prices where supported.
-   [ ] Implement token information where supported.
-   [x] Implement pool/liquidity retrieval where supported.
-   [ ] Implement trades where useful and supported.
-   [ ] Implement OHLCV where useful and supported.
-   [ ] Investigate holders/wallet endpoints only where relevant and
    supported.
-   [x] Add runtime response validation.
-   [ ] Add timeout and retry policy.
-   [x] Add rate-limit handling.
-   [x] Add deduplication.
-   [x] Add endpoint-appropriate cache.
-   [ ] Preserve provider and retrieval timestamps.
-   [ ] Add freshness labels.
-   [x] Add attribution.
-   [x] Add automated integration tests.
-   [ ] Add live smoke test when credentials are available.

Data integrity: - \[ \] Missing values are unavailable, not zero. - \[
\] Stale data is labelled. - \[ \] Historical and current values are
distinct. - \[ \] Market cap is not liquidity. - \[ \] Pool reserves are
not guaranteed exit value. - \[ \] Pools are not double-counted. - \[ \]
Token symbols are not treated as unique identifiers. - \[ \] No fixture
appears as live data. - \[ \] Every displayed value has source and
timestamp.

**Gate:** Live call succeeds with a valid key, or live verification is
honestly blocked by missing access. Integration code and fixture tests
must still be complete.

------------------------------------------------------------------------

# 11. Phase 8 --- Solana wallet and payment flow

**Objective:** Build genuine, independently verified payments.

## Wallet

-   [ ] Implement wallet discovery.
-   [ ] Connect/disconnect.
-   [ ] Display public key and network.
-   [ ] Handle account changes.
-   [ ] Read SOL balance.
-   [ ] Read supported SPL balances.
-   [ ] Handle unsupported wallet and RPC errors.

## Payment request

-   [ ] Verify current Solana Pay specification.
-   [x] Generate unique cryptographic reference.
-   [x] Bind reference to group/request.
-   [x] Bind recipient.
-   [ ] Bind token mint.
-   [x] Bind exact amount.
-   [ ] Bind quote and expiry.
-   [x] Construct valid payment URI.
-   [x] Generate QR from actual URI.
-   [x] Display request details.

## Backend verification

-   [ ] Receive candidate transaction signature.
-   [ ] Query trusted RPC independently.
-   [ ] Check cluster.
-   [ ] Check transaction success.
-   [ ] Check confirmation/finality.
-   [ ] Check recipient.
-   [ ] Check mint.
-   [ ] Check exact amount and decimals.
-   [ ] Check payment reference.
-   [ ] Check request validity.
-   [ ] Reject duplicate signature.
-   [ ] Implement idempotent credit.
-   [ ] Update ledger only after verification.
-   [ ] Provide explorer link.

## Safe testing

-   [ ] Use devnet for automated payment tests where possible.
-   [ ] Label devnet clearly.
-   [ ] Never use real funds in automated tests.
-   [ ] Do not claim mainnet tested based on devnet.
-   [ ] Document wallet automation limitations.

**Gate:** A real payment request is generated and backend verification
correctly handles valid and invalid cases.

------------------------------------------------------------------------

# 12. Phase 9 --- Treasury intelligence

**Objective:** Show useful and honest treasury market context.

-   [ ] Read configured treasury wallet.
-   [ ] Retrieve supported balances.
-   [x] Identify token mint, program and decimals.
-   [x] Retrieve CoinGecko prices.
-   [ ] Calculate indicative reference values.
-   [ ] Show asset allocation.
-   [ ] Show unpriced assets separately.
-   [x] Retrieve relevant pools where supported.
-   [x] Show reported liquidity context.
-   [ ] Retrieve market activity where supported.
-   [x] Show historical price context.
-   [ ] Calculate documented volatility/drawdown if appropriate.
-   [ ] Show observation windows.
-   [ ] Add stablecoin deviation monitor only with transparent
    methodology.
-   [ ] Display source and freshness.
-   [ ] Avoid prediction or safety claims.

**Gate:** RPC balances match evidence; valuation is sourced; limitations
are visible.

------------------------------------------------------------------------

# 13. Phase 10 --- Full frontend/backend integration

-   [x] Connect landing page to group creation.
-   [x] Connect auth to dashboard.
-   [x] Connect invitations to membership.
-   [ ] Connect contribution requests to CoinGecko pricing.
-   [ ] Connect payment request to Solana Pay.
-   [ ] Connect verification to ledger.
-   [x] Connect off-chain approvals.
-   [x] Connect expenses to ledger.
-   [x] Connect expense shares to balances.
-   [ ] Connect treasury balances to market data.
-   [x] Connect activity feed to audit events.
-   [x] Connect exports to ledger data.
-   [ ] Implement all loading states.
-   [ ] Implement empty states.
-   [ ] Implement partial-data states.
-   [ ] Implement stale-data states.
-   [ ] Implement error/retry states.
-   [ ] Remove dead controls.
-   [ ] Check every financial value's source.
-   [ ] Test mobile journeys.

**Gate:** A new user can create a group, invite a member, request/record
a contribution, verify an on-chain payment where configured,
create/split an expense, view balances and export a report.

------------------------------------------------------------------------

# 14. Phase 11 --- Security, privacy, accessibility and performance

## Security

-   [ ] Server-side authentication and authorisation.
-   [ ] Database RLS or equivalent.
-   [x] Secret scan.
-   [x] Dependency audit.
-   [ ] Static analysis.
-   [ ] Input validation.
-   [ ] Output encoding.
-   [ ] CSRF protection where relevant.
-   [ ] Secure headers and CSP.
-   [ ] API rate limiting.
-   [ ] Request-size limits.
-   [ ] Secure invitation token handling.
-   [ ] Payment idempotency.
-   [ ] Upload validation.
-   [ ] Error sanitisation.
-   [ ] Secure cookies.
-   [ ] Log redaction.
-   [ ] No client secret exposure.
-   [ ] No secrets in Git history.

## Privacy

-   [x] Private group isolation.
-   [ ] Minimal personal data.
-   [ ] Public page filtering.
-   [ ] Data export.
-   [ ] Deletion/retention policy.
-   [ ] No sale of wallet or personal data.

## Accessibility

-   [ ] Keyboard navigation.
-   [ ] Focus visibility.
-   [ ] Semantic markup.
-   [ ] Form labels.
-   [ ] Screen-reader support.
-   [ ] Contrast.
-   [ ] Reduced motion.
-   [ ] Accessible charts/tables.

## Performance

-   [ ] Initial page load.
-   [ ] API deduplication and caching.
-   [ ] Database query review.
-   [ ] 3D lazy loading.
-   [ ] 3D fallback.
-   [ ] Resource disposal.
-   [ ] Mobile performance.
-   [ ] Lighthouse review.

**Gate:** No unresolved critical security issue. Other findings
documented and prioritised.

------------------------------------------------------------------------

# 15. Phase 12 --- Testing and debugging

## Unit tests

-   [x] Currency arithmetic.
-   [x] Token base-unit arithmetic.
-   [ ] Token decimals.
-   [x] Expense split.
-   [x] Remainder allocation.
-   [x] Settlement.
-   [ ] Contribution state transitions.
-   [ ] Quote expiry.
-   [ ] Data freshness.
-   [ ] CoinGecko normalisation.
-   [ ] Missing values.
-   [ ] Treasury valuation.
-   [ ] Concentration.
-   [ ] Payment reference.

## Ledger tests

-   [ ] Duplicate signature rejected.
-   [x] Pending excluded from verified total.
-   [x] Self-reported excluded from verified total.
-   [ ] Approved off-chain distinct.
-   [x] Reversal retains history.
-   [-] Concurrent writes safe. Duplicate credit tested.
-   [x] Splits sum exactly.
-   [ ] Currencies not mixed.

## CoinGecko integration tests

-   [x] Valid response.
-   [x] Invalid key.
-   [x] Plan restriction.
-   [ ] Unsupported token.
-   [x] Rate limit.
-   [ ] Timeout.
-   [x] Server error.
-   [x] Partial response.
-   [x] Missing price.
-   [ ] Stale data.
-   [x] Malformed response.
-   [ ] Attribution.
-   [ ] Timestamp propagation.

## Solana tests

-   [ ] Wallet discovery.
-   [ ] Connect/disconnect.
-   [ ] Account change.
-   [x] Wrong network.
-   [ ] Payment URI.
-   [ ] QR.
-   [x] Reference match.
-   [x] Recipient check.
-   [x] Mint check.
-   [x] Amount check.
-   [x] Decimals.
-   [ ] Pending transaction.
-   [ ] Confirmed transaction.
-   [x] Failed transaction.
-   [ ] Duplicate.
-   [x] Expired request.
-   [ ] Wrong token.
-   [x] Wrong recipient.
-   [ ] Token-2022 if supported.

## Database and access tests

-   [x] Private group isolation.
-   [x] Viewer restrictions.
-   [x] Member restrictions.
-   [x] Treasurer permissions.
-   [ ] Owner permissions.
-   [x] Invitation expiry/revocation.
-   [ ] Public page filtering.
-   [ ] Service credentials server-only.

## End-to-end tests

Use Playwright: - \[ \] Sign in. - \[ \] Create group. - \[ \]
Invite/join second user. - \[ \] Create contribution request. - \[ \]
Display QR. - \[ \] Devnet payment test where configured. - \[ \] Record
off-chain contribution. - \[ \] Approve off-chain contribution. - \[ \]
Create expense. - \[ \] Equal split. - \[ \] Custom split. - \[ \]
Member balances. - \[ \] Treasury. - \[ \] Export. - \[ \] Mobile
navigation. - \[ \] Error/empty/loading states.

## Visual and accessibility

Test 360×800, 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. - \[
\] No horizontal overflow. - \[ \] Dialogs fit. - \[ \] QR visible. - \[
\] Buttons reachable. - \[ \] Focus visible. - \[ \] Contrast
reviewed. - \[ \] Reduced motion works. - \[ \] WebGL fallback works. -
\[ \] 3D performance acceptable.

## Required release commands

Adapt to the chosen package manager:

``` bash
npm ci
npm run lint
npm run typecheck
npm run test
npm run test:integration
npm run test:e2e
npm run build
```

Also run migrations validation, secret scanning, dependency audit and
static analysis.

For each defect: 1. Reproduce. 2. Record error and steps. 3. Identify
root cause. 4. Fix root cause. 5. Add regression test. 6. Rerun affected
test. 7. Rerun complete release gate. 8. Update status and known
limitations.

**Gate:** Required tests pass or external blockers are explicitly
recorded. No known critical defect remains.

------------------------------------------------------------------------

# 16. Phase 13 --- Production packaging and deployment

## Packaging

-   [ ] Production Dockerfile.
-   [ ] Docker Compose for local setup where useful.
-   [ ] Environment validation.
-   [x] Health endpoint.
-   [ ] Secure headers.
-   [ ] Structured logging without secrets.
-   [ ] Rate limits.
-   [ ] Database migration instructions.
-   [ ] Backup and restore instructions.
-   [ ] Reverse proxy configuration.
-   [ ] HTTPS instructions.
-   [ ] Restart policy.
-   [ ] Rollback instructions.
-   [ ] Monitoring guidance.
-   [ ] No public database port.
-   [ ] No development credentials in production.
-   [ ] Demo mode isolated or disabled.

## Deployment permission gate

Before deployment, confirm target host/account, authorisation,
credentials, domain/DNS permission if relevant, and whether any existing
service must be preserved.

Do not provision paid resources or alter DNS without permission.

## Deployment sequence

1.  Run final release tests.
2.  Build production image.
3.  Back up existing data if applicable.
4.  Apply migrations.
5.  Deploy application.
6.  Configure reverse proxy.
7.  Configure HTTPS.
8.  Start services.
9.  Verify health endpoint.
10. Verify homepage.
11. Verify authentication.
12. Verify database.
13. Verify CoinGecko.
14. Verify Solana configuration.
15. Verify payment request.
16. Run a safe payment verification test.
17. Verify group and expense workflows.
18. Verify export.
19. Verify mobile layout.
20. Inspect logs for errors/secrets.
21. Test restart.
22. Confirm rollback procedure.

**Gate:** Live URL is opened and smoke-tested. If credentials are
missing, deployment remains blocked and exact manual steps are
documented.

------------------------------------------------------------------------

# 17. Phase 14 --- GitHub final verification and push

GitHub publication must occur after final testing and security checks.

## Pre-push checks

-   [ ] Confirm correct repository root.
-   [ ] Confirm correct branch.
-   [ ] Confirm no unrelated files.
-   [ ] Confirm `.env` and secrets are ignored.
-   [ ] Run secret scanner.
-   [ ] Inspect staged files.
-   [ ] Inspect diff.
-   [ ] Confirm screenshots contain no private data.
-   [ ] Confirm README matches implementation.
-   [ ] Run complete test suite.
-   [ ] Run production build.
-   [ ] Validate migrations.
-   [ ] Resolve release blockers.

Run:

``` bash
git status
git diff --check
git diff --stat
git diff
```

## Final quality gate

``` bash
npm ci
npm run lint
npm run typecheck
npm run test
npm run test:integration
npm run test:e2e
npm run build
```

Add the configured secret scan, dependency audit and static analysis.

If a required check fails, stop and fix it.

## Stage and commit

``` bash
git add -A
git status
git diff --cached --check
git diff --cached --stat
```

Inspect the staged content. Then:

``` bash
git commit -m "Release: MOSAIC verified application"
```

Do not create an empty commit.

## Verify remote and push

``` bash
git remote -v
git branch --show-current
git log -1 --oneline
```

If no remote exists, create a new repository only with user
authorisation. Confirm owner, name and visibility. Never overwrite an
unrelated repository.

After confirming the correct remote:

``` bash
git push -u origin HEAD
```

Never force-push.

If push is rejected, inspect remote changes, reconcile safely, rerun
relevant tests and push normally.

## Post-push checks

-   [ ] Push succeeded.
-   [ ] Branch recorded.
-   [ ] Commit hash recorded.
-   [ ] Repository opened on GitHub.
-   [ ] Visibility verified.
-   [ ] README renders.
-   [ ] `.env.example` exists.
-   [ ] No `.env` or secrets exist.
-   [ ] Required docs exist.
-   [ ] Screenshots render.
-   [ ] CI runs.
-   [ ] Repository URL recorded in `PROJECT_STATUS.md`.

**Gate:** Pushed commit matches the verified local release commit and
repository is accessible.

------------------------------------------------------------------------

# 18. Phase 15 --- Documentation and handover assets

## README

-   [ ] Product overview.
-   [ ] Problem and users.
-   [ ] Differentiator.
-   [ ] Features.
-   [ ] Screenshots.
-   [ ] Technology stack.
-   [ ] Architecture.
-   [ ] Installation.
-   [ ] Environment setup.
-   [ ] Database migrations.
-   [ ] CoinGecko usage.
-   [ ] Solana usage.
-   [ ] Payment verification.
-   [ ] Treasury methodology.
-   [ ] Security and privacy.
-   [ ] Test commands/results.
-   [ ] Deployment.
-   [ ] Known limitations.
-   [ ] Live URL if verified.
-   [ ] Demo video if available.
-   [ ] Licence.

## Additional documents

-   [ ] `AGENTS.md`
-   [ ] `PLAN.md`
-   [ ] `PROJECT_STATUS.md`
-   [ ] `DECISIONS.md`
-   [ ] `docs/product-research.md`
-   [ ] `docs/product-requirements.md`
-   [ ] `docs/architecture.md`
-   [ ] `docs/database-schema.md`
-   [ ] `docs/coingecko-integration.md`
-   [ ] `docs/solana-payments.md`
-   [ ] `docs/payment-verification.md`
-   [ ] `docs/treasury-methodology.md`
-   [ ] `docs/security.md`
-   [ ] `docs/privacy.md`
-   [ ] `docs/testing.md`
-   [ ] `docs/deployment.md`
-   [ ] `docs/known-limitations.md`

## Screenshots

Capture two to four actual application screenshots: 1. Group overview
and Collective Money Ledger. 2. Solana payment request and QR. 3.
Verified payment and expense reconciliation. 4. CoinGecko treasury
intelligence.

Use a labelled demo group. Never expose secrets or private data. Never
present test fixtures as live data.

## Three-minute demo

Prepare a concise video: - 0:00--0:20 problem. - 0:20--0:45 group
creation. - 0:45--1:15 payment request. - 1:15--1:40 transaction
verification. - 1:40--2:05 expense and split. - 2:05--2:40 CoinGecko
treasury context. - 2:40--3:00 Collective Money Ledger differentiator.

Use genuine functionality and clearly label test networks.

**Gate:** Documentation matches the implementation and demo assets are
genuine.

------------------------------------------------------------------------

# 19. Phase 16 --- Final launch verification

After deployment and GitHub publication:

-   [ ] Open live URL in a fresh browser session.
-   [ ] Verify HTTPS.
-   [ ] Sign in with a test account.
-   [ ] Create/open an authorised demo group.
-   [ ] Create a contribution request.
-   [ ] Verify CoinGecko data and attribution.
-   [ ] Verify QR and payment URI.
-   [ ] Run safe payment verification.
-   [ ] Confirm ledger idempotency.
-   [ ] Record and approve an off-chain contribution.
-   [ ] Create and split an expense.
-   [ ] Verify member balances.
-   [ ] Open treasury.
-   [ ] Export a report.
-   [ ] Test mobile.
-   [ ] Inspect browser console.
-   [ ] Inspect server logs.
-   [ ] Check for secret leakage.
-   [ ] Check health endpoint.
-   [ ] Confirm backup and rollback instructions.

Prepare handover details: - Production URL. - GitHub URL. - Branch and
commit hash. - Deployment target. - Required environment variable
names. - Database migration status. - CoinGecko integration status. -
Solana cluster/RPC configuration. - Test results. - Security findings. -
Known limitations. - Remaining user actions.

------------------------------------------------------------------------

# 20. Final acceptance checklist

## Product

-   [ ] Groups and invitations.
-   [ ] Roles and permissions.
-   [ ] Contribution requests.
-   [ ] Off-chain contribution approval.
-   [ ] Expenses and splitting.
-   [ ] Settlement calculations.
-   [ ] Collective Money Ledger.
-   [ ] Audit history.
-   [ ] Export.

## CoinGecko

-   [ ] Server-side API key.
-   [ ] Real prices.
-   [ ] Historical data where supported.
-   [ ] Pool/liquidity data where supported.
-   [ ] Trades/OHLCV where supported.
-   [ ] Honest unsupported-data handling.
-   [ ] Source/timestamps.
-   [ ] Attribution.
-   [ ] Rate-limit compliance.
-   [ ] No fabricated live data.

## Solana

-   [ ] Wallet connection.
-   [ ] Payment request.
-   [ ] QR.
-   [ ] Unique reference.
-   [ ] Backend verification.
-   [ ] Recipient/mint/amount/network checks.
-   [ ] Confirmation state.
-   [ ] Idempotency.
-   [ ] No custody/private-key collection.

## Interface

-   [ ] Original visual identity.
-   [ ] Responsive.
-   [ ] Accessible.
-   [ ] Loading/empty/error states.
-   [ ] Original 3D.
-   [ ] WebGL fallback.
-   [ ] Reduced motion.
-   [ ] No dead controls.
-   [ ] No false live indicators.

## Security and quality

-   [ ] Secrets excluded.
-   [ ] Server permissions.
-   [ ] Database policy tests.
-   [ ] Invitation security.
-   [ ] Payment idempotency.
-   [ ] Input validation.
-   [ ] Secure headers.
-   [ ] Dependency scan.
-   [ ] Unit tests.
-   [ ] Integration tests.
-   [ ] E2E tests.
-   [ ] Lint/typecheck/build.
-   [ ] Performance/accessibility review.
-   [ ] No unresolved critical defect.

## Release and launch

-   [ ] Production config.
-   [ ] Deployment tested.
-   [ ] HTTPS.
-   [x] Health endpoint.
-   [ ] Backup/rollback.
-   [ ] Final Git checks.
-   [ ] Tests before commit.
-   [ ] Commit created.
-   [ ] Correct remote.
-   [ ] Push succeeds.
-   [ ] Pushed commit verified.
-   [ ] README complete.
-   [ ] `.env.example` safe.
-   [ ] Screenshots captured.
-   [ ] Demo video recorded.
-   [ ] Live URL verified.
-   [ ] Handover completed.

------------------------------------------------------------------------

# 21. Final instruction

Execute every phase. Do not stop at planning or frontend work. Build the
complete application, configure the environment, implement CoinGecko and
Solana integrations, test financial calculations and payment
verification, debug defects, secure the product, prepare production
packaging, deploy when authorised, run live smoke tests, push the
verified release to GitHub and complete the documentation.

Update this plan and `PROJECT_STATUS.md` continuously. A phase is
complete only when its acceptance gate has evidence.

The final outcome must be a reliable, maintainable, secure and genuinely
usable product.

------------------------------------------------------------------------

# 23. Complete GitHub repository file creation and verification

The repository must be a professional, clean, maintainable software
project. Create every relevant file below, verify its contents and keep
it updated. Do not create meaningless placeholders or unnecessary files
merely to fill a template.

## 23.1 Required root files

  -----------------------------------------------------------------------
  File                    Purpose                 Verification
  ----------------------- ----------------------- -----------------------
  `README.md`             Product overview,       All commands and claims
                          setup, features,        match the actual
                          architecture, data      project
                          sources and launch
                          instructions

  `AGENTS.md`             Permanent Codex         Read before each major
                          instructions            task

  `PLAN.md`               Complete execution      Updated after every
                          roadmap                 task/phase

  `PROJECT_STATUS.md`     Actual progress and     Updated continuously
                          evidence

  `DECISIONS.md`          Architecture/product    Decisions have
                          decision record         rationale and impact

  `CHANGELOG.md`          Release history         Updated for each
                                                  release

  `CONTRIBUTING.md`       Contribution and        Commands work from a
                          development process     clean checkout

  `SECURITY.md`           Vulnerability reporting No unsupported promises
                          and security policy

  `.env.example`          Safe environment        Matches environment
                          template                validator; no real
                                                  secrets

  `.gitignore`            Exclude secrets,        Test with
                          caches, builds and      `git check-ignore`
                          local data

  `.gitattributes`        Consistent text/binary  Check clean diffs
                          handling and line
                          endings

  `.editorconfig`         Consistent editor       Verify common file
                          formatting              types

  `.nvmrc` or equivalent  Runtime version         Matches CI and
                                                  deployment

  `package.json`          Scripts and             Every script exists
                          dependencies

  Package lockfile        Reproducible dependency Clean install succeeds
                          resolution

  `tsconfig.json`         Strict TypeScript       Typecheck passes
                          configuration

  `eslint.config.mjs`     Lint rules              Lint passes

  Prettier config         Formatting              Format check passes

  `next.config.ts` or     Framework configuration Production build passes
  equivalent

  `Dockerfile`            Production container    Docker build succeeds

  `docker-compose.yml`    Local services where    Local stack starts and
                          useful                  stops cleanly

  `LICENSE`               Project licence         Create only after the
                                                  user-approved licence
                                                  is selected
  -----------------------------------------------------------------------

Add `CODE_OF_CONDUCT.md` if public contributions are invited. Do not
choose a licence or make legal claims without documenting the decision.

## 23.2 Required GitHub directory and files

Create and validate, as relevant:

``` text
.github/
├── workflows/
│   ├── ci.yml
│   ├── security.yml
│   ├── codeql.yml
│   ├── dependency-review.yml
│   ├── release.yml
│   └── deploy.yml
├── dependabot.yml
├── ISSUE_TEMPLATE/
│   ├── bug_report.yml
│   └── feature_request.yml
├── PULL_REQUEST_TEMPLATE.md
└── CODEOWNERS
```

Rules: - CI must run on pull requests and protected branches. - CI must
install from the lockfile and run lint, typecheck, tests and production
build. - Security workflow must run the available
secret/dependency/static scans. - CodeQL workflow should be added where
supported. - Dependency review should be added where supported. -
Release workflow should run only on a verified release/tag process. -
Deployment workflow must not run against an unapproved environment. -
Use protected GitHub Environments for deployment secrets and approval
where applicable. - Pin third-party actions to verified immutable SHAs
where practical. - Dependabot should maintain dependencies and GitHub
Actions. - Issue forms must collect reproducible details without asking
users to publish secrets. - Pull request template must request tests,
screenshots where relevant, security impact and documentation updates. -
Add `CODEOWNERS` only when actual owners are known. - Do not create fake
CI/deployment badges. - Verify YAML syntax and workflow behaviour.

## 23.3 Source tree and asset files

Create a coherent structure similar to:

``` text
mosaic/
├── app/
├── components/
├── src/
│   ├── server/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── coingecko/
│   │   ├── solana/
│   │   ├── payments/
│   │   ├── ledger/
│   │   └── permissions/
│   ├── lib/
│   ├── schemas/
│   ├── types/
│   └── hooks/
├── public/
│   ├── icons/
│   ├── images/
│   ├── favicon.ico
│   ├── favicon.svg
│   └── site.webmanifest
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── visual/
│   └── fixtures/
├── scripts/
├── docs/
├── supabase/
│   └── migrations/
└── .github/
```

Adjust for the selected framework and database. Do not create empty
folders or redundant abstraction layers.

Where useful, add: - OpenAPI specification for application APIs. -
Mermaid architecture diagram. - Mermaid payment-verification sequence
diagram. - Database ER diagram. - Data-flow diagram. -
Environment-variable reference. - Asset licence/provenance register.

## 23.4 Web metadata and public assets

Create and verify: - Favicon. - App icons. - Web manifest if
installable/PWA support is enabled. - Original Open Graph preview
image. - Correct page title and description. - Canonical URL only after
production domain is known. - `robots.txt` and sitemap only for pages
intended to be indexed. - No private group or financial routes exposed
to indexing. - No third-party brand assets without permission/licence.

## 23.5 File-type and repository hygiene

The repository must contain source, configuration, tests, documentation
and licensed assets---not build clutter.

Exclude: - `.env` and secret files. - `node_modules/`. - `.next/` and
framework build output. - `dist/` unless intentionally publishing a
required distribution. - Coverage output. - Playwright traces/videos
unless intentionally retained as release evidence. - Logs. - Temporary
files. - Local database files. - OS/editor junk. - Private exports. -
Unredacted screenshots. - Unlicensed 3D models or images.

Use one package manager and one lockfile. Confirm imports work on a
case-sensitive Linux filesystem. Verify all scripts, paths and docs from
a clean clone.

## 23.6 Repository validation commands

Adapt to the actual stack and include equivalent checks:

``` bash
git status
git diff --check
npm ci
npm run lint
npm run typecheck
npm run test
npm run test:integration
npm run test:e2e
npm run build
```

Also validate: - GitHub Actions YAML. - `.env.example` against
environment validation. - All README commands. - All internal links. -
Migration from an empty database. - Lockfile consistency. - Secret
exclusion. - Dependency licence inventory. - No broken imports. - No
unused or abandoned components.

**Acceptance gate:** The repository can be cloned and built from a clean
environment using only documented steps and required external
credentials.

------------------------------------------------------------------------

# 24. Premium interface, design review and stunning 3D presence

The interface is a major product requirement. It must be clean, precise,
attractive, distinctive and easy to use. Visual quality must never
compromise financial correctness or accessibility.

## 24.1 Design direction

Create a premium consumer-finance aesthetic with: - Light-first, warm
neutral surfaces. - Deep ink/navy typography. - Restrained jade/teal
action colour. - Muted violet group identity accents. - Amber pending
states. - Coral error states. - A carefully designed dark theme if
implemented. - Excellent spacing, alignment, typography and hierarchy. -
Tabular numerals and aligned financial columns. - Minimal but meaningful
charts. - Clear status labels and source timestamps.

Do not use: - Excessive gradients. - Excessive glassmorphism. - Random
card grids. - Oversized typography everywhere. - Dense trading-terminal
layouts. - Excessive neon or particle effects. - Unnecessary
animation. - Generic template layouts. - Fake live activity.

## 24.2 Original 3D visual system

Build a distinctive procedural 3D MOSAIC sculpture made of interlocking
geometric tiles/nodes. The visual should express people and
contributions becoming one shared whole.

Required experiences: 1. Landing hero: a premium, slowly moving 3D
MOSAIC sculpture. 2. Group overview: a data-driven representation of
collective progress. 3. Treasury: optional 3D allocation view only if it
improves understanding.

The 3D scene must be driven by actual application state. If there is no
data, show a clearly labelled neutral empty state---not invented
progress.

Technical requirements: - Procedural geometry preferred. - Carefully
tuned lighting, shadows, material roughness and depth. - Consistent
camera and composition. - Smooth but restrained motion. - Lazy
loading. - Static SVG/CSS fallback. - Reduced-motion support. - Pause
when off-screen. - Dispose GPU resources. - Limit draw calls and
particle counts. - Test on low/mid-range devices. - Accessible text
equivalents. - Licence/provenance for any external assets.

## 24.3 Design iteration process

For every major screen: - Create a layout specification. - Implement the
actual screen. - Capture screenshot at desktop and mobile sizes. -
Review hierarchy and whitespace. - Review alignment and typography. -
Review colour and contrast. - Review financial value readability. -
Review loading/empty/error states. - Review keyboard and screen-reader
behaviour. - Fix inconsistencies. - Re-capture and compare.

Do not consider a screen complete because it renders. It must be
visually reviewed and functionally tested.

## 24.4 Visual regression and design acceptance

Add visual tests or a documented screenshot review process.

Check: - Landing hero composition. - Group overview. -
Contribution/payment page. - Treasury view. - Activity timeline. -
Mobile navigation. - Dialogs and forms. - 3D fallback. - Reduced-motion
mode.

Acceptance: - No clipping or overlap. - No horizontal scrolling at
supported widths. - No misaligned financial values. - No inconsistent
component styling. - No illegible metadata. - No 3D scene blocking core
actions. - No visual state that misrepresents pending/verified payments.

------------------------------------------------------------------------

# 25. Continuous update protocol --- update every workstream

Codex must maintain the project records continuously, not only at the
end.

## 25.1 After every task

Update: - `PLAN.md` status. - `PROJECT_STATUS.md` evidence. -
`DECISIONS.md` if a material decision was made. - Relevant docs. - Tests
and fixtures. - README if user-visible functionality/setup changed.

## 25.2 After schema changes

-   Create migration.
-   Update schema documentation.
-   Update types.
-   Update seed/test data.
-   Run migration and integrity tests.

## 25.3 After API changes

-   Update service contracts.
-   Update endpoint documentation.
-   Update validation.
-   Update attribution/provenance.
-   Update integration tests.
-   Verify rate-limit behaviour.

## 25.4 After payment changes

-   Update payment state machine.
-   Update verification rules.
-   Test all mismatch and duplicate cases.
-   Verify idempotency.
-   Update Solana documentation.

## 25.5 After design changes

-   Update component documentation if needed.
-   Capture fresh screenshots.
-   Run visual, responsive and accessibility checks.
-   Confirm 3D is performant and data-driven.

## 25.6 After dependency changes

-   Update lockfile.
-   Review security and licences.
-   Run lint, typecheck, tests and build.
-   Update runtime documentation.

## 25.7 After deployment changes

-   Update deployment guide.
-   Record version and commit.
-   Run smoke tests.
-   Record health and rollback evidence.

## 25.8 After each release

-   Update `CHANGELOG.md`.
-   Record version and commit.
-   Record test results.
-   Record known limitations.
-   Verify remote repository and live deployment.

**No stale plan or status document is acceptable.**

------------------------------------------------------------------------

# 26. GitHub final release and push

GitHub publication is mandatory only after all release checks pass and
the user has authorised the target repository.

## 26.1 Pre-commit checks

``` bash
git status
git diff --check
git diff --stat
```

Run all project quality checks, secret scanning, dependency audit and
migration validation. Inspect all staged files. Ensure `.env`, keys,
tokens, private exports and generated clutter are excluded.

## 26.2 Stage and inspect

``` bash
git add -A
git status
git diff --cached --check
git diff --cached --stat
```

Inspect staged files before committing.

## 26.3 Commit

``` bash
git commit -m "Release: MOSAIC verified application"
```

Do not create an empty commit.

## 26.4 Verify remote and push

``` bash
git remote -v
git branch --show-current
git log -1 --oneline
git push -u origin HEAD
```

Verify the remote is the correct repository. Never force-push. Do not
overwrite an unrelated repository. If remote history conflicts, fetch
and reconcile safely, rerun tests and push normally.

## 26.5 Post-push verification

-   Confirm push succeeded.
-   Record branch and commit hash.
-   Open the repository.
-   Verify README rendering.
-   Verify `.env.example`.
-   Verify no secrets.
-   Verify documentation and screenshots.
-   Verify CI starts and passes.
-   Record the repository URL.

------------------------------------------------------------------------

# 27. Production deployment and launch

## 27.1 Preparation

-   [ ] Production Dockerfile.
-   [ ] Environment validation.
-   [x] Health endpoint.
-   [ ] Database migration process.
-   [ ] Secure reverse proxy instructions.
-   [ ] HTTPS configuration.
-   [ ] Restart policy.
-   [ ] Backup/restore procedure.
-   [ ] Rollback procedure.
-   [ ] Logging without secrets.
-   [ ] Monitoring guidance.
-   [ ] Rate limiting.
-   [ ] No public database port.
-   [ ] No development credentials in production.

## 27.2 Authorisation

Before external changes, confirm: - Hosting target. - Account and
permissions. - Required credentials. - Domain/DNS permission if
needed. - Whether an existing deployment must be preserved.

Do not provision paid services or alter DNS without permission.

## 27.3 Deployment sequence

1.  Run complete release tests.
2.  Build production image.
3.  Back up existing data if applicable.
4.  Apply migrations.
5.  Deploy.
6.  Configure reverse proxy and HTTPS.
7.  Start services.
8.  Verify health endpoint.
9.  Verify homepage.
10. Verify authentication.
11. Verify database.
12. Verify CoinGecko.
13. Verify Solana configuration.
14. Verify payment request.
15. Run safe payment verification test.
16. Verify group and expense flows.
17. Verify export.
18. Verify mobile.
19. Inspect logs.
20. Test restart.
21. Confirm rollback.

Do not claim launch until the live URL has been opened and smoke-tested.

------------------------------------------------------------------------

# 28. Full test and release gates

Required scripts, adapted to the chosen package manager:

``` bash
npm ci
npm run lint
npm run typecheck
npm run test
npm run test:integration
npm run test:e2e
npm run build
```

Also run: - Database migration validation. - Secret scan. - Dependency
audit. - Static analysis. - Visual/responsive review. - Accessibility
review. - Production container build. - Live smoke tests when deployed.

For every failure: 1. Reproduce. 2. Identify root cause. 3. Fix root
cause. 4. Add regression test. 5. Rerun affected tests. 6. Rerun full
release gate. 7. Update status.

No unresolved critical security or financial-integrity defect may be
accepted for release.

------------------------------------------------------------------------

# 29. Final file-by-file creation and maintenance register

Create and maintain a table in `PROJECT_STATUS.md` with columns: -
Path. - Purpose. - Created. - Validated. - Last updated. -
Evidence/notes.

At minimum, review these files:

  Path                                        Required validation
  ------------------------------------------- ------------------------------------------
  `AGENTS.md`                                 Instructions accurate and current
  `PLAN.md`                                   Tasks and gates updated
  `PROJECT_STATUS.md`                         Evidence-based current status
  `DECISIONS.md`                              Material decisions recorded
  `README.md`                                 Clean-checkout instructions work
  `.env.example`                              Matches environment schema; no secrets
  `.gitignore`                                Secrets/build/cache excluded
  `.gitattributes`                            Line endings and binary handling
  `.editorconfig`                             Formatting consistency
  `.nvmrc`                                    Runtime matches CI
  `package.json`                              Scripts and dependencies valid
  Lockfile                                    Clean install works
  `tsconfig.json`                             Strict typecheck passes
  Lint config                                 Lint passes
  Format config                               Format check passes
  Framework config                            Production build passes
  `Dockerfile`                                Container builds
  `docker-compose.yml`                        Local services work where used
  `.github/workflows/ci.yml`                  CI passes
  `.github/workflows/security.yml`            Security checks run
  `.github/workflows/codeql.yml`              Valid where supported
  `.github/workflows/dependency-review.yml`   Valid where supported
  `.github/workflows/release.yml`             Release process is safe
  `.github/workflows/deploy.yml`              Protected deployment only
  `.github/dependabot.yml`                    Valid update config
  Issue templates                             Valid YAML and useful fields
  PR template                                 Includes tests, docs and security impact
  `SECURITY.md`                               Reporting process is accurate
  `CONTRIBUTING.md`                           Development instructions work
  `CHANGELOG.md`                              Releases recorded
  `LICENSE`                                   User-approved licence
  App source                                  Imports, types, lint and tests pass
  Components                                  No dead/duplicate components
  Server services                             Secrets remain server-side
  Database migrations                         Apply from empty database
  Tests                                       Run and provide meaningful coverage
  `docs/`                                     Matches actual system
  Public assets                               Original/licensed and optimised
  3D assets                                   Provenance and licence recorded
  Screenshots                                 Actual app, no secrets or private data

------------------------------------------------------------------------

# 30. Final acceptance checklist

## Product

-   [ ] Group management.
-   [ ] Membership and invitations.
-   [ ] Role permissions.
-   [ ] Contribution requests.
-   [ ] Off-chain contribution approval.
-   [ ] Expense creation and splitting.
-   [ ] Settlement calculations.
-   [ ] Collective Money Ledger.
-   [ ] Activity/audit history.
-   [ ] Export.

## Data and blockchain

-   [ ] Real CoinGecko integration.
-   [ ] Source and freshness.
-   [ ] Attribution.
-   [ ] Rate-limit handling.
-   [ ] Solana wallet.
-   [ ] Valid payment request.
-   [ ] QR code.
-   [ ] Backend verification.
-   [ ] Duplicate prevention.
-   [ ] No custody/private-key collection.

## Design

-   [ ] Clean, original visual identity.
-   [ ] Attractive, polished, consistent interface.
-   [ ] Original, meaningful 3D presence.
-   [ ] WebGL fallback.
-   [ ] Reduced motion.
-   [ ] Responsive.
-   [ ] Accessible.
-   [ ] No dead controls.
-   [ ] No misleading visual states.

## Engineering

-   [ ] Complete repository structure.
-   [ ] All required configuration and docs.
-   [ ] CI workflows.
-   [ ] Security workflows.
-   [ ] Migrations.
-   [ ] Clean install.
-   [ ] No broken imports.
-   [ ] No stale docs.
-   [ ] No unused dependencies or abandoned files.
-   [ ] Tests pass.
-   [ ] Production build passes.

## Release

-   [ ] Security review.
-   [ ] Production configuration.
-   [ ] Deployment tested.
-   [ ] HTTPS.
-   [ ] Health check.
-   [ ] Backup and rollback.
-   [ ] Git final checks.
-   [ ] GitHub push.
-   [ ] Pushed commit verified.
-   [ ] README and docs verified.
-   [ ] Live smoke tests.
-   [ ] Handover complete.

------------------------------------------------------------------------

# 31. Final instruction

Execute the entire plan. Do not stop at planning or a visual prototype.
Build the full application, create and validate all required
source/configuration/documentation/GitHub files, implement the actual
integrations, complete testing and debugging, maintain the project
records after every meaningful change, secure the product, deploy it
when authorised, push the verified release and confirm the live
application.

The final outcome must be a clean, coherent, aesthetic, attractive,
high-quality and genuinely usable product with a meaningful 3D presence,
reliable financial logic, real data, secure payment verification,
complete documentation and a verified release process.

[-] Phases 1–3 · scope and architecture recorded. Dependency setup in progress.

[-] Phases 4–6 · exact splits, membership schema, append-only events and session primitives under test.
[-] Phases 7–9 · provider clients written. Live market access and payment tests outstanding.

[-] Phases 10–12 · application integrated. Browser, security and quality review in progress.

[-] Phases 11–15 · browser workflow verified and live market checks passed. Container, GitHub and handover checks open. [!] Phase 16 awaits hosting.

## Verification checkpoint · 2026-12-13

[x] Phase 3 local startup correction. Added npm run dev and verified existing-server detection with npm.cmd in Windows PowerShell. See PROJECT_STATUS.md for the browser regression.

[x] Development snapshot pushed to main and verified against GitHub. See PROJECT_STATUS.md.

[x] Local npm gate and public market read smoke checks. See PROJECT_STATUS.md for evidence by phase.

[-] Wallet, security, accessibility and handover review continue.

[!] Funded devnet approval, Docker build, authorised hosting and release verification remain open. The development snapshot is on GitHub.

[x] Guide routing and local saved workspace. All six actions reached the expected login destination. Activity filtering, devnet reference lookup contracts and read-only treasury history passed local checks. See PROJECT_STATUS.md.

[!] Funded devnet wallet round trip and production deployment remain unverified.

[x] Local regression gate passed with 5 unit tests, 21 integration tests, 3 browser journeys and production build. See PROJECT_STATUS.md for scope and outstanding deployment checks.

[x] Local guide and saved workspace on port 3003, recovery-code sign-in reset, member access suspension, exact split preview, wallet export and enhanced devnet validation. See PROJECT_STATUS.md for tests.
[x] Local demo accounts and private sample group. Verified both roles through all six guide sections, exports and print action.
[x] Signed-in owner shortcut from the guide to the devnet recipient field. Verified on port 3003 and in the isolated QR creation test.
[x] Simplified signup and footer, added validation for new and reset passwords, and verified saved demo access after restart.
[x] Review demo balances, approval guidance, duplicate Overview controls, treasury links, UTC daily prices and wallet switching. Automated regression and live read checks recorded in PROJECT_STATUS.md.
[x] Consolidated payment forms and QR navigation passed the final Chrome run. Both roles and the live chart passed on the restarted local workspace.
[x] Separate treasury holdings from the editable savings goal. Test custom goal entry, address scanning and payment QR review.
[x] Verified denied-camera fallback, 360 px QR review and local account access after reload.
[x] Simplified balance labels, group activity and guide language. Verified payer and recipient views in isolation and both settled accounts locally.
[x] Verified optional goals, migration 006 and Received and Paid totals. Cleared the saved demo target and compared the previous ledger rows.
[x] Replaced redundant status messages with expense totals and a filtered history link. Verified pending controls, mobile layouts and both saved demo accounts.
[-] Manual security review. Local sensitive fields and small archives encrypted. Hosted settings and encrypted cloud volume remain unverified.
[x] Local transaction-only Viewer role, authenticated PNG record checks and transfer-time verification. Isolated browser and provider tests passed.
[-] Verify live market display, update walkthrough images and recheck the saved app. Public release and hosted verification remain open.
