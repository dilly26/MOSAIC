# MOSAIC project status
Updated 15 December 2026 · Windows x64 · main · development snapshot on GitHub.

**In progress. Release blocked.** Production deployment and release remain open. The original intake template is preserved below for reference only. This register supersedes its default values.

## 15 December 2026 verification
Published [development revision 6cd42e5](https://github.com/dilly26/MOSAIC/commit/6cd42e5116578e792ce05583de9b4bd48fc050172ca1412267905845450b07e5) to main. GitHub reported the same full commit as the local checkout. All 115 source archive entries matched the working files before publication. The videos, narration, captions, credentials and local databases were excluded. This update supersedes the earlier pre-push status below. Public hosting and funded devnet verification remain open.

The fresh source copy passed npm ci and the live-read gate. File hashes matched the working sources before this documentation update. The gate checked 115 files, lint and formatting on 43 files, strict types, 7 unit tests, 29 integration tests, the production build and 4 Chrome tests. The five lint warnings were resolved. There were 95 informational suggestions. The live script reported two assets, 169 observations, 20 pools and successful mainnet and devnet reads. npm audit reported zero known vulnerabilities.

Added a production-only trusted proxy option and tested direct, trusted, malformed and multiple addresses. The Oracle deployment guide is ready for private rehearsal. The host, container and public URL remain unverified. An isolated request for 0.001 devnet SOL and a genesis check succeeded. The free RPC faucet returned HTTP 410. No transfer was signed or credited. A funded devnet wallet test remains required.

The new silent walkthrough played in Chrome at 1600 × 900 for 131.72 seconds. Fourteen sampled frames covered the group, approval, expense, record check, market data and test payment form. Timed narration and captions were prepared separately. No voice track was generated. The owner will handle hosting and video publication. No release push or public launch is recorded here.

## Local demo on 13 December 2026
Created a separate sample trip on port 3003 via signup, one-time invitation, reporting and approval. Two fresh Chrome logins reached all six guide destinations at 1440 and 360 pixels respectively. Confirmed USD 300 received and USD 900 remaining, approval controls restricted to the owner in this pair, three expense categories in downloaded CSV and print handler invocation. A repeat setup refused to overwrite the ignored login file. No wallet was attached and no SOL was sent.

The signed-in owner’s “Try a test payment” link opened the recipient field on port 3003. Rechecked both logins after the build. The isolated browser test verified focus and QR generation. Local gate passed with 104 files inspected, 5 unit tests, 21 integration tests, a production build and 3 Chrome journeys. The login file is plaintext for local testing only and excluded by Git and Docker. No cloud or GitHub publication in this step.

## Signup revision on 13 December 2026
The short username placeholder and error-only password guidance passed Chrome tests. Captured 360 px and 1440 px signup screens and reviewed the mobile layout. Removed the duplicate footer name. The first build failed on a TypeScript annotation outside the Next app directory. Sharing the same regular expression without that annotation fixed compilation. The gate passed with 6 unit, 21 integration and 4 browser tests and a production build. The refreshed server on 3003 returned HTTP 200 for recovery and both saved accounts reached all six guide destinations after restart.

## Demo and wallet review on 13 December 2026
Both existing accounts reached all six sections. The saved demo had changed to USD 450 approved against USD 1,200 and a USD 75 owner report without another active reviewer. No demo roles, invites or ledger entries were changed during this review. Fixed truncated progress, repeated Overview controls, missing reviewer guidance and adjacent treasury links. The daily list now groups actual observations by UTC date. Live read checks returned two spot prices, 169 historical observations, 20 pool records and successful mainnet and devnet balance reads.

An isolated Chrome wallet fixture checked exclusive selection, receiving-account protection, account change during preparation, disconnect and request expiry. No signature or transfer was made. A mobile screenshot showed the test request form reopening after creation. Clearing the guide fragment and grouping the two request forms passed the final build and gate with 6 unit, 24 integration and 4 browser tests.

The saved server ignored console shutdown. An isolated copy reopened with the demo history before stopping the idle process and restarting on port 3003. Health returned HTTP 200. Chrome verified both logins and all six destinations again, 37.5% progress, owner reviewer guidance, CSV content, print invocation and the live slider at both ends with eight distinct UTC dates across the rolling week. The group has no attached wallet. Physical wallet signing and funded settlement remain unverified.

## QR and goal update
The first full gate passed after adding local image and camera decoding. Chrome accepted the generated request QR, rejected a changed amount and an unrelated URL, and stopped a simulated video track after decoding. The isolated owner changed a USD 100 goal to USD 275.75 and reopened the saved setting. Removed goal comparisons from Treasury. The existing demo group was left intact. npm audit returned zero vulnerabilities. Mobile camera denial and local reload checks pending.

Final scanner checks passed with 34 tests. The mobile member could load an image after denying camera access. The saved app returned HTTP 200 and both accounts reached all guide sections. Owner scans in Settings and Contributions showed the address for review and were cancelled without saving. No physical camera or signed payment was used.

## Workspace language and balances
Replaced the signed balance explanation with To pay and To receive, moved the member chart into an optional breakdown, and combined duplicate settled states. Simplified group navigation, activity filters, guide and wallet history. The production build and 34 automated tests passed, including both payment directions. Reviewed the mobile Expenses screenshot. Both saved accounts reached all six sections and showed All settled with a settlement in Activity. No saved transaction or goal was changed during testing.

## Optional goals
The demo creation script previously supplied USD 1,200 and the original schema required a positive goal. Migration 006 allows an unset goal. The production build and 34 tests passed. Port 3003 returned HTTP 200 after restart. Cleared only the saved sample trip goal through owner Settings. All previous CSV rows remained intact. Owner and member both saw USD 450.00 Received and USD 164.00 Paid without a target, percentage or remaining amount. Unsettled amounts stay labeled Pending.

## Expense summary
Removed both settled messages and added a total, optional category breakdown and filtered activity link. Empty charts and unused payment controls stay hidden. The production build and 35 tests passed, including pending and completed payment states. Reviewed the 360 px expense summary screenshot. After a graceful restart, port 3003 returned HTTP 200. Both demo accounts saw USD 164.00 and opened three expense records via View expenses. No financial entries were changed.

## Record verification and transaction visibility
Saved workspace follow-up on 14 December. After a graceful restart on port 3003, a separate Node health request returned ok. The Owner reached all guide destinations, decoded address QR images without saving, checked a signed manual file, exported CSV and exercised print and the price slider. The second saved login now has Viewer access. A smoke script expecting Member navigation timed out, then a role-specific Chrome run confirmed all seven links led to read-only Activity at 360 pixels without export or payment actions. Roles were preserved. The repository URL responded HTTP 200 anonymously for the existing snapshot. No new commit was published.

14 December 2026. Completed and verified locally. Reviewed 20 supplied URLs including two service endpoints. Updated setup and integration guidance and captured four current screenshots from isolated browser tests. Recorded a separate 55-second local walkthrough at 1366 × 820 using an in-memory demo. No video was uploaded. Clarified that pool figures cover both assets. The live browser test checks individual Solana pool URL format and uniqueness, without assuming external pages will always be available.

The live-read gate passed 6 unit, 29 integration and 4 Chrome tests, formatting, type checks and the build. Lint reported five warnings. The provider check returned two spot prices, 169 observations, 20 pools and successful mainnet and devnet balance queries. npm audit reported zero known vulnerabilities. This did not test funded transfers, production hosting or public release.

The first local gate passed with the read-only Viewer role, restricted exports, authenticated PNG records and repeat scan checks. Chrome tested file exchange between two users, modified bytes, stale member forms and server-side denial of restricted downloads. Provider tests exercised transfer evidence and price observation windows with fixtures. No funded transfer or release was performed.

## GitHub verification
A clean copy passed npm ci and npm run gate with 3 unit tests, 15 integration tests, 1 browser test and a production build. Lint reported 3 warnings. The credential pattern scan covered 90 files and npm audit found zero vulnerabilities. GitHub required SHA-256. The converted commit matched the working files and git fsck passed.

## Workspace revision
Local navigation completed and verified. The original guide described four workflows but only linked to authentication. Added tab routing and isolated preview storage. Initial browser gate passed. Three Activity tests and four history tests passed. Live mainnet history returned three finalized entries with net SOL changes. The local gate passed with 3 unit, 15 integration and one two-account browser journey. Playwright verified signup intent, single-group settings routing, expense splits, settlement, filtered export link, accessibility scans and six widths. Public guide actions from localhost:3001 reached all six expected login tabs on 127.0.0.1:3002 in Chrome. Both health endpoints returned HTTP 200. Saved workspace uses a fresh data-preview volume. No old records were migrated. Restart persistence and recovery from the old checkpoint remain unverified. No funded wallet transfer, release or cloud deployment occurred.

## Current workspace checks
13 December 2026 · Local workspace on 127.0.0.1:3003 with a separate data-local database. Headless Chrome followed all six localhost:3001 guide task links to HTTP 200 login destinations and selected Treasury. Local health responded 200. The final npm run gate passed lint, formatting, typecheck, 5 unit tests, 21 integration tests, production build and 3 browser journeys covering routing, recovery and the two-account group workflow. npm audit reported zero known vulnerabilities. Separate authentication tests for encrypted data and archives passed. A temporary, isolated database survived clean restart and restore. Earlier volumes remain separate and unrecovered.

New records use AES-256-GCM for group names, wallet addresses, private ledger payloads and images. Metadata, amounts, historic records and exported files are outside this protection. Local workflows require manual execution and there is no local Dependabot schedule. No hosted settings were verified. Concurrent staged changes were observed. These results refer to the working tree only. Live wallet approval, production TLS, disk encryption, deployment, and publication of this revision remain open.

## Phase progress
Phase | Status | Evidence
---|---|---
0 Workspace | Completed and verified | Isolated Git root, runtime and access inventory below
1 Product | In progress | Desk research and scope in docs/product-*.md. Interviews and name clearance open
2 Architecture | In progress | Decisions and service contracts documented. Formal threat review open
3 Environment | In progress | npm ci, local server, build and test server. Clean install from the committed lockfile passed
4 Interface | In progress | CSS sculpture, responsive screens and axe tested. Physical devices and full design review open
5 Database | In progress | PGlite migrations 001 and 002, isolation, session and invitation tests. Owner, Treasurer, Member and Viewer restrictions exercised
6 Ledger | In progress | Expense, reporting, approval, settlement, receipt and export journeys passed. Approval reversal and archive verified
7 CoinGecko | In progress | Public spot and history plus GeckoTerminal pools verified. Pro access untested
8 Solana | Blocked | RPC identities and balances read, unsigned transaction and verification contracts tested. Need a funded devnet wallet for a real approval
9 Treasury | In progress | Read-only SOL and USDC queries and interactive price chart tested. Nonzero wallet comparison pending
10 Integration | In progress | Local group journey passed. Wallet round trip outstanding
11 Assurance | In progress | Audit, lint, axe and credential patterns checked. Independent security and performance review open
12 Testing | In progress | Local evidence below. External gates open
13 Packaging | Blocked | Dockerfile, Compose and runbook prepared. No Docker or authorised host
14 GitHub | Completed and verified | GitHub main matched the [development commit](https://github.com/dilly26/MOSAIC/commit/111dd33593bfa759ee0aa61d286f6234978368ce75956099a97042bcbfa080aa) after the initial push.
15 Handover | In progress | README and technical docs present. Funded verification footage and final demo outstanding
16 Launch | Blocked | No host, URL, HTTPS, rollback or live smoke evidence

## Landing refresh
Next.js compiles the public home, guide, login and account creation pages. The signed-in journey from signup and invitation through contribution approval, expenses, settlement and ledger export passed in Playwright. The browser check also verified that the landing sculpture approaches and retreats in depth, all 25 tiles distort, the sculpture reassembles, and pause and reduced motion work. Desktop, mobile and peak-burst captures are in docs/screenshots.

The USD goal coverage card uses current CoinGecko reference prices and complete SOL and USDC balances. The provider smoke returned two assets, 169 price observations and 20 pool records, and both Solana RPCs answered balance queries. The local demo account uses synthetic records. Production deployment and an independently confirmed funded devnet payment remain open.

The original local data directory failed to reopen after the preview process was forcibly stopped. A separate recovery copy reproduced an invalid PostgreSQL checkpoint. The original was preserved. The isolated preview at port 3001 uses a fresh in-memory database, with a synthetic goal, contribution and split expense. All six authenticated screens were checked on that preview. A verified restore is pending.

## Test register
On 2026-12-13, local uncommitted build, Node 26.13.1, npm 11.20.0.

- npm ci installed 101 packages. npm audit reported zero known vulnerabilities. npm warned about esbuild postinstall policy. Native bundler worked. Lockfile includes permissive, MPL and LGPL components. Redistribution review remains open.
- npm run gate passed on the local Windows workspace. Biome formatting, lint, strict TypeScript and production bundle passed. Informational style suggestions remain. No Linux clean clone or container execution.
- 3 unit and 7 integration tests passed including decimal conservation, raw transfer mismatch cases, expiry, network checks, concurrent credit attempts, append-only protection, provider errors and receipt rejection.
- Playwright Chrome passed registration, sign-out and sign-in, two-user group isolation, invite, report and approval, three split modes, receipt retrieval, settlement, QR generation, ledger CSV and reduced motion. Axe ran on seven screens at desktop width. Overflow checked at 360×800, 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. Screenshots under test-results are regenerated. Browser tests use isolated records.
- Optional LIVE_READS=1 browser run exercised the real seven-day trend and keyboard selector. scripts/live.mjs read two assets, 169 prices and 20 pools. Both RPCs answered balance queries. No genuine transaction was signed or confirmed.
- npm run inspect checks YAML parsing, common credential patterns and README paths. No local history exists. No hosted CI run. git diff --check alone cannot inspect untracked files.

## Decisions, defects and blockers
See DECISIONS.md, docs/security.md and docs/known-limitations.md. The user selected https://github.com/dilly26/MOSAIC.git. Do not push until final verification. Production requires an approved host, persistent volume, secret configuration and restore rehearsal. No hosted database or storage credentials are needed for this single-process build.

- Browser registration failed with a null Origin under no-referrer. same-origin fixed the regression without accepting null.
- Live genesis hashes were longer than abbreviated cluster IDs. Full hashes now match and the shortened form fails regression tests.
- The scanner matched multiline blanks and a test key expression. Restricting assignment matching to the same line and using generated test values resolved false positives.
- The sandbox restricted parent directory traversal for esbuild. External execution required a process-only Git trust exception for this sandbox-created repository. No global exception.
- Public onchain data returned 401 from CoinGecko. Public GeckoTerminal returned real pools. Validate addresses and USDC relationships before display.

## Work log
Execution evidence  2026-12-13
Phase 0 completed and verified. git init -b main and rev-parse confirmed MOSAIC isolated from Downloads. No remote or history. Windows x64, Git 2.56.0, node 26.13.1, npm 11.20.0. No gh, docker, psql or Playwright CLI on PATH. Browser cache lacks Chromium. Shell and web available. No matching provider, RPC, storage, DB, hosting or auth environment names. GitHub authentication unverified. Need confirmed remote, hosting account and key for live market tests. Local work continues.

2026-12-13 · docs/product-research.md, product-requirements.md and architecture.md record desk research and technical boundaries. npm registry confirmed Kit and wallet runtime support. Lock generated. git ls-remote returned success with no branch heads for user-selected dilly26/MOSAIC.

2026-12-13 · Empty in-memory PGlite migration returned zero events. tsc passed for initial domain and DB modules. git remote -v confirms dilly26/MOSAIC.
2026-12-13 · npm audit found zero vulnerabilities. Live getGenesisHash on both public RPCs identified truncated network constants. Corrected to full values, regression pending. CoinGecko Pro key missing.

2026-12-13 · npm test 3/3 and test:integration 4/4 passed including genesis regression, single concurrent credit, raw transaction checks, private access, expired invites and provider failures. Typecheck passed. esbuild required parent traversal outside sandbox. Initial production bundle created. Browser checks pending.

2026-12-13 · Browser run found null Origin on form submission under no-referrer. Changed to same-origin. Playwright then passed two-user workflow, six viewport sizes and axe on seven screens. Live public CoinGecko price + 169 historical points, GeckoTerminal 20 pools and both Solana RPC balance reads validated. Direct keyless CoinGecko onchain returned 401, use public GeckoTerminal. Container and workflow files created. Docker unavailable.


2026-12-13 · Public reads and keyboard chart passed after mint validation. Browser captures retained in docs/screenshots. Local checks do not verify wallet signing or deployment.

2026-12-13 · Database regression extended to revocation, role escalation denial, separate treasurer review, duplicate approval, reversal preservation and group edit/archive. npm start opened the persistent database. Local GET /health, /, /app.js and /tiles.js returned HTTP 200 at localhost:3000. git check-ignore confirmed .env, data and dist exclusion. No production URL.

## File inventory

Local startup correction · Reproduced a missing dev script and PowerShell blocking npm.ps1. Added a development launcher and documented npm.cmd. With the persistent instance running, npm.cmd run dev returned http://localhost:3000 without opening a second database. Playwright now starts an isolated test instance through the same dev script.
Path | Purpose | Created | Validated | Last updated | Evidence
---|---|---|---|---|---
scripts/workspace.mjs | Saved workspace | Yes | HTTP 200 | 2026-12-13 | Port 3002
src/server/activity.ts | Filters and export | Yes | Integration and browser | 2026-12-13 | tests/integration/activity.ts
src/server/history.ts | Treasury transactions | Yes | Live and contract | 2026-12-13 | tests/integration/history.ts
web/components/Guide.module.css | Guide layout | Yes | Browser | 2026-12-13 | docs/screenshots/tour360.png
scripts/dev.mjs | Local launcher | Yes | Existing server and fresh startup | 2026-12-13 | npm.cmd run dev detected port 3000. Playwright started port 3197 via npm run dev. Full gate passed with 3 unit, 7 integration and 1 browser test. Read-only market and RPC checks passed.
.dockerignore | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
.editorconfig | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
.env.example | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
.gitattributes | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
.github/ISSUE_TEMPLATE/bug_report.yml | Repository automation or review | Yes | Syntax only | 2026-12-13 | See evidence above
.github/ISSUE_TEMPLATE/feature_request.yml | Repository automation or review | Yes | Syntax only | 2026-12-13 | See evidence above
.github/PULL_REQUEST_TEMPLATE.md | Repository automation or review | Yes | Review open | 2026-12-13 | See evidence above
.github/dependabot.yml | Repository automation or review | Yes | Syntax only | 2026-12-13 | See evidence above
.github/workflows/ci.yml | Repository automation or review | Yes | Syntax only | 2026-12-13 | See evidence above
.github/workflows/codeql.yml | Repository automation or review | Yes | Syntax only | 2026-12-13 | See evidence above
.github/workflows/dependency-review.yml | Repository automation or review | Yes | Syntax only | 2026-12-13 | See evidence above
.github/workflows/release.yml | Repository automation or review | Yes | Syntax only | 2026-12-13 | See evidence above
.github/workflows/security.yml | Repository automation or review | Yes | Syntax only | 2026-12-13 | See evidence above
.gitignore | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
.nvmrc | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
AGENTS.md | Project records | Yes | Review open | 2026-12-13 | See evidence above
CHANGELOG.md | Project records | Yes | Review open | 2026-12-13 | See evidence above
CONTRIBUTING.md | Project records | Yes | Review open | 2026-12-13 | See evidence above
DECISIONS.md | Project records | Yes | Review open | 2026-12-13 | See evidence above
Dockerfile | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
PLAN.md | Project records | Yes | Review open | 2026-12-13 | See evidence above
PROJECT_STATUS.md | Project records | Yes | Review open | 2026-12-13 | See evidence above
README.md | Project records | Yes | Review open | 2026-12-13 | See evidence above
SECURITY.md | Project records | Yes | Review open | 2026-12-13 | See evidence above
docker-compose.yml | Configuration or asset | Yes | Syntax only | 2026-12-13 | See evidence above
docs/architecture.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/coingecko-integration.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/database-schema.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/deployment.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/known-limitations.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/payment-verification.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/privacy.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/product-requirements.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/product-research.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/screenshots/expenses360.png | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/screenshots/overview1440.png | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/screenshots/treasury360.png | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/security.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/solana-payments.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/testing.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
docs/treasury-methodology.md | Product and technical handover | Yes | Review open | 2026-12-13 | See evidence above
migrations/001.sql | PostgreSQL schema | Yes | Empty DB | 2026-12-13 | See evidence above
migrations/002.sql | PostgreSQL schema | Yes | Empty DB | 2026-12-13 | See evidence above
package-lock.json | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
package.json | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
playwright.config.ts | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
public/mark.svg | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above
scripts/build.mjs | Build or validation | Yes | Review open | 2026-12-13 | See evidence above
scripts/inspect.mjs | Build or validation | Yes | Review open | 2026-12-13 | See evidence above
scripts/live.mjs | Build or validation | Yes | Review open | 2026-12-13 | See evidence above
src/client/app.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/client/style.css | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/client/tiles.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/lib/money.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/server/chain.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/server/db.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/server/groups.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/server/main.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/server/market.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/server/receipt.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/server/send.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
src/server/ui.ts | Application implementation | Yes | Typecheck | 2026-12-13 | Local gate
tests/e2e/workspace.spec.ts | Regression coverage | Yes | Typecheck | 2026-12-13 | See evidence above
tests/integration/database.ts | Regression coverage | Yes | Typecheck | 2026-12-13 | See evidence above
tests/integration/providers.ts | Regression coverage | Yes | Typecheck | 2026-12-13 | See evidence above
tests/integration/security.ts | Regression coverage | Yes | Typecheck | 2026-12-13 | See evidence above
tests/unit/money.ts | Regression coverage | Yes | Typecheck | 2026-12-13 | See evidence above
tsconfig.json | Configuration or asset | Yes | Review open | 2026-12-13 | See evidence above

<details>
<summary>Archived intake template, before implementation</summary>

# MOSAIC --- Project Status

**Product:** MOSAIC\
**Tagline:** Money works better together.\
**Purpose:** Live execution status, verification evidence, decisions and
blockers.\
**Initial status:** NOT STARTED --- this file is a baseline template and
does not claim that implementation has occurred.\
**Execution roadmap:** `PLAN.md`\
**Repository instructions:** `AGENTS.md`

------------------------------------------------------------------------

# 1. Current release status

  -----------------------------------------------------------------------
  Area                    Status                  Evidence / notes
  ----------------------- ----------------------- -----------------------
  Workspace inspection    Not started             Awaiting Codex
                                                  inspection

  Product research        Not started             No research evidence
                                                  recorded

  Architecture            Not started             No architecture
                                                  verified

  Repository setup        Not started             No repository
                                                  verification

  Development environment Not started             Runtime and
                                                  dependencies not
                                                  inspected

  Database and            Not started             No migrations or auth
  authentication                                  tests

  Group and ledger        Not started             No implementation
  workflows                                       verified

  CoinGecko integration   Not started             Credentials and
                                                  endpoint access not
                                                  verified

  Solana wallet           Not started             Wallet/RPC
  integration                                     configuration not
                                                  verified

  Payment verification    Not started             No transaction
                                                  verification evidence

  Treasury intelligence   Not started             No live data evidence

  UI and responsive       Not started             No browser review
  design

  3D interface            Not started             No implementation or
                                                  fallback verified

  Security review         Not started             No scan or threat
                                                  review evidence

  Unit tests              Not started             No test results

  Integration tests       Not started             No test results

  End-to-end tests        Not started             No browser test results

  Production build        Not started             No build result

  Deployment              Not started             No hosting target
                                                  verified

  GitHub push             Not started             No remote or commit
                                                  verified

  Live smoke tests        Not started             No live URL verified

  Documentation           Not started             This file and companion
                                                  instructions are the
                                                  initial baseline

  Release readiness       Not started             No acceptance gates
                                                  passed
  -----------------------------------------------------------------------

**Do not change a status to Completed and verified without evidence.**

------------------------------------------------------------------------

# 2. Current product scope

MOSAIC is intended to provide:

-   Shared groups and goals.
-   Member invitations and roles.
-   Contribution requests.
-   On-chain Solana payment requests and independent verification.
-   Clearly separated off-chain contribution records.
-   Shared expenses and splitting.
-   Member balances and settlement calculations.
-   An auditable Collective Money Ledger.
-   CoinGecko-powered token valuation and treasury market context.
-   Read-only treasury balance monitoring.
-   Financial exports.
-   Responsive, accessible interface.
-   Original 3D visual identity with a static fallback.

The application is non-custodial. It must not request private keys or
seed phrases, promise returns, guarantee liquidity or silently move
funds.

------------------------------------------------------------------------

# 3. Environment and access inventory

Codex must complete this section after inspecting the actual
environment. Never paste secret values here.

  -----------------------------------------------------------------------
  Requirement             Available?              Safe reference / notes
  ----------------------- ----------------------- -----------------------
  Project workspace       Unknown

  OS / architecture       Unknown

  Node.js                 Unknown

  Package manager         Unknown

  Git                     Unknown

  Docker                  Unknown

  PostgreSQL              Unknown

  Browser automation      Unknown

  CoinGecko API key       Unknown                 Record presence only;
                                                  never value

  Solana RPC endpoint     Unknown                 Record provider/name
                                                  only; never secret

  Database access         Unknown                 Record configured/not
                                                  configured

  Authentication provider Unknown

  GitHub authentication   Unknown                 Never record token

  Hosting target          Unknown

  Domain/DNS access       Unknown

  Storage provider        Unknown
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 4. Phase progress

Use the same phase names as `PLAN.md`.

  Phase                                                   Status        Evidence / commit / test reference
  ------------------------------------------------------- ------------- ------------------------------------
  0\. Workspace and credential audit                      Not started
  1\. Product research and requirements                   Not started
  2\. Technical research and architecture                 Not started
  3\. Repository and environment setup                    Not started
  4\. Design system and frontend foundation               Not started
  5\. Database, authentication and permissions            Not started
  6\. Collective Money Ledger and group workflows         Not started
  7\. CoinGecko integration                               Not started
  8\. Solana wallet and payment flow                      Not started
  9\. Treasury intelligence                               Not started
  10\. Full application integration                       Not started
  11\. Security, privacy, accessibility and performance   Not started
  12\. Testing and debugging                              Not started
  13\. Production packaging and deployment                Not started
  14\. GitHub final verification and push                 Not started
  15\. Documentation and handover assets                  Not started
  16\. Final launch verification                          Not started

------------------------------------------------------------------------

# 5. Test evidence

Codex must record actual results, date/time, environment and relevant
commit.

  Check                           Status    Command / evidence   Notes
  ------------------------------- --------- -------------------- -------
  Dependency installation         Not run
  Lint                            Not run
  Typecheck                       Not run
  Unit tests                      Not run
  Integration tests               Not run
  End-to-end tests                Not run
  Database migration validation   Not run
  CoinGecko live smoke test       Not run
  Solana devnet verification      Not run
  Security scan                   Not run
  Secret scan                     Not run
  Accessibility review            Not run
  Responsive review               Not run
  Performance review              Not run
  Production build                Not run
  Docker build                    Not run
  Live health check               Not run
  Live payment smoke test         Not run

A test blocked by missing external credentials must be marked Blocked,
not Passed.

------------------------------------------------------------------------

# 6. Security and privacy findings

  -----------------------------------------------------------------------
  Finding           Severity          Status            Remediation /
                                                        evidence
  ----------------- ----------------- ----------------- -----------------
  No findings       Unknown           Not assessed      Run the security
  assessed yet                                          review

  -----------------------------------------------------------------------

Record: - Secret exposure findings. - Authentication/authorisation
findings. - Database policy findings. - Payment verification findings. -
Dependency vulnerabilities. - Input validation findings. - File upload
findings. - Logging/privacy findings. - HTTP header/CSP findings.

Do not mark security as passed until the review and relevant tests have
been completed.

------------------------------------------------------------------------

# 7. External dependencies and blockers

  ---------------------------------------------------------------------------
  Dependency        Required for         Status            Exact next action
  ----------------- -------------------- ----------------- ------------------
  CoinGecko API     Live market data     Unknown           Verify whether a
  access                                                   valid key is
                                                           configured

  Solana RPC access Wallet/transaction   Unknown           Verify endpoint
                    verification                           and credentials

  Database service  Multi-user           Unknown           Select/configure
                    persistence                            provider

  Authentication    User accounts        Unknown           Configure selected
  provider                                                 provider

  GitHub access     Public repository    Unknown           Verify CLI/account
                    push                                   access

  Hosting access    Production           Unknown           Confirm authorised
                    deployment                             target

  Domain/DNS access Custom domain, if    Unknown           Confirm ownership
                    desired                                and permission

  Storage access    Receipt attachments, Unknown           Configure secure
                    if enabled                             storage
  ---------------------------------------------------------------------------

Do not record secret values. Record only provider, configuration status
and the action needed.

------------------------------------------------------------------------

# 8. Decisions log

Add decisions in this format:

  -----------------------------------------------------------------------
  Date              Decision          Reason            Impact
  ----------------- ----------------- ----------------- -----------------
  Pending           Product is a      Keep the product  Defines initial
                    non-custodial     focused on        scope
                    collaborative     everyday group
                    finance platform  money
                                      coordination

  -----------------------------------------------------------------------

Record decisions about: - Framework and package manager. - Database and
authentication. - CoinGecko endpoints. - Solana libraries and network. -
Payment verification rules. - Token support. - Hosting and deployment. -
Data retention. - Brand name and visual design.

------------------------------------------------------------------------

# 9. Defect and debugging log

Use this format for every significant defect:

  ----------------------------------------------------------------------------------
  ID         Severity   Reproduction   Root cause Fix        Regression   Status
                        steps                                test
  ---------- ---------- -------------- ---------- ---------- ------------ ----------
  ---        ---        ---            ---        ---        ---          No defects
                                                                          recorded
                                                                          yet

  ----------------------------------------------------------------------------------

Never record a defect as fixed until the regression test passes.

------------------------------------------------------------------------

# 10. Release and GitHub status

  Item                      Status          Evidence
  ------------------------- --------------- ----------
  Final lint                Not run
  Final typecheck           Not run
  Final unit tests          Not run
  Final integration tests   Not run
  Final E2E tests           Not run
  Final production build    Not run
  Secret scan               Not run
  Dependency audit          Not run
  Staged diff reviewed      Not run
  Commit created            Not started
  Correct remote verified   Not started
  Push completed            Not started
  Pushed commit verified    Not started
  Public repository URL     Not available
  Final commit hash         Not available

GitHub push must occur only after the final quality gate and secret
review. Never force-push. Never publish to an unverified or unrelated
remote.

------------------------------------------------------------------------

# 11. Deployment and live status

  Item                                  Status          Evidence
  ------------------------------------- --------------- ----------
  Production configuration              Not started
  Environment validation                Not run
  Docker build                          Not run
  Database migration                    Not run
  HTTPS                                 Not verified
  Health endpoint                       Not verified
  Authentication smoke test             Not run
  CoinGecko live request                Not run
  Solana configuration                  Not verified
  Payment request smoke test            Not run
  Transaction verification smoke test   Not run
  Group workflow smoke test             Not run
  Expense workflow smoke test           Not run
  Export smoke test                     Not run
  Mobile smoke test                     Not run
  Logs reviewed                         Not run
  Backup/restore plan                   Not started
  Rollback plan                         Not started
  Live URL                              Not available

A URL is not considered live until it has been opened and the main
workflows have been smoke-tested.

------------------------------------------------------------------------

# 12. Documentation and handover status

  -----------------------------------------------------------------------
  Deliverable             Status                  Path / URL
  ----------------------- ----------------------- -----------------------
  `AGENTS.md`             Created as initial      `AGENTS.md`
                          instructions

  `PLAN.md`               Created as initial      `PLAN.md`
                          roadmap

  `PROJECT_STATUS.md`     Created as initial      `PROJECT_STATUS.md`
                          status baseline

  `DECISIONS.md`          Not started

  `README.md`             Not started

  `.env.example`          Not started

  Architecture            Not started
  documentation

  Database documentation  Not started

  CoinGecko documentation Not started

  Solana payment          Not started
  documentation

  Payment verification    Not started
  documentation

  Treasury methodology    Not started

  Security documentation  Not started

  Privacy documentation   Not started

  Testing report          Not started

  Deployment guide        Not started

  Known limitations       Not started

  Genuine screenshots     Not started

  Three-minute demo video Not started
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 13. Current blockers

No external blockers have been verified yet. Codex must inspect the
environment and update this section.

For each blocker record: - What is blocked. - Why it is blocked. - What
has already been completed. - Exact credential or permission needed. -
Whether independent work can continue. - Who must perform the next
action.

------------------------------------------------------------------------

# 14. Next actions

The first Codex session must:

1.  Read `AGENTS.md`, `PLAN.md` and this file.
2.  Inspect the workspace and available tools.
3.  Verify current official API and Solana documentation.
4.  Create the separate project repository.
5.  Create `DECISIONS.md` and the required documentation structure.
6.  Update Phase 0 with actual findings.
7.  Begin Phase 1 without overwriting unrelated work.

------------------------------------------------------------------------

# 15. Change log

  -----------------------------------------------------------------------
  Date                    Change                  Evidence
  ----------------------- ----------------------- -----------------------
  Initial baseline        Created project status  No implementation is
                          structure before        claimed
                          implementation

  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 16. Release declaration

Do not change this section to READY until every required release gate in
`PLAN.md` has evidence.

**Current release state: NOT STARTED / NOT VERIFIED.**

When complete, replace this statement with: - Release version. - Commit
hash. - Build result. - Test summary. - Security review summary. -
Deployment URL. - Smoke-test evidence. - Remaining limitations.

A truthful status is mandatory. This file must never imply that a
feature, test, deployment or release exists when it has not been
verified.

------------------------------------------------------------------------

# 17. File-by-file repository inventory

Codex must populate this table as files are created and validated. Do
not mark a file verified merely because it exists.

  ---------------------------------------------------------------------------------------------------------------
  Path / file                                 Created        Validated      Last updated   Evidence / notes
  ------------------------------------------- -------------- -------------- -------------- ----------------------
  `AGENTS.md`                                 Baseline       Pending        Initial        Repository
                                                                                           instructions

  `PLAN.md`                                   Baseline       Pending        Initial        Execution roadmap

  `PROJECT_STATUS.md`                         Baseline       Pending        Initial        Status register

  `DECISIONS.md`                              Pending        Pending        ---            Decision record

  `README.md`                                 Pending        Pending        ---            Clean setup and
                                                                                           product documentation

  `.env.example`                              Pending        Pending        ---            Must contain
                                                                                           placeholders only

  `.gitignore`                                Pending        Pending        ---            Verify ignored files

  `.gitattributes`                            Pending        Pending        ---            Line-ending and binary
                                                                                           rules

  `.editorconfig`                             Pending        Pending        ---            Editor consistency

  `.nvmrc` / runtime file                     Pending        Pending        ---            Match CI/runtime

  `package.json`                              Pending        Pending        ---            Scripts and
                                                                                           dependencies

  Lockfile                                    Pending        Pending        ---            Clean install

  TypeScript config                           Pending        Pending        ---            Strict typecheck

  Lint/format config                          Pending        Pending        ---            Lint and format checks

  Framework config                            Pending        Pending        ---            Production build

  `Dockerfile`                                Pending        Pending        ---            Container build

  `docker-compose.yml`                        Pending        Pending        ---            Local services if used

  `.github/workflows/ci.yml`                  Pending        Pending        ---            CI checks

  `.github/workflows/security.yml`            Pending        Pending        ---            Security checks

  `.github/workflows/codeql.yml`              Pending        Pending        ---            If supported

  `.github/workflows/dependency-review.yml`   Pending        Pending        ---            If supported

  `.github/workflows/release.yml`             Pending        Pending        ---            Safe release workflow

  `.github/workflows/deploy.yml`              Pending        Pending        ---            Protected deployment
                                                                                           only

  `.github/dependabot.yml`                    Pending        Pending        ---            Dependency updates

  Issue templates                             Pending        Pending        ---            Valid YAML

  Pull request template                       Pending        Pending        ---            Review checklist

  `CONTRIBUTING.md`                           Pending        Pending        ---            Development workflow

  `SECURITY.md`                               Pending        Pending        ---            Vulnerability
                                                                                           reporting

  `CHANGELOG.md`                              Pending        Pending        ---            Release updates

  `LICENSE`                                   Pending        Pending        ---            Await user-approved
                                                                                           licence

  Application source                          Pending        Pending        ---            Types, imports, lint
                                                                                           and tests

  Database migrations                         Pending        Pending        ---            Apply from empty
                                                                                           database

  Test suites                                 Pending        Pending        ---            Unit/integration/E2E

  `docs/`                                     Pending        Pending        ---            Must match
                                                                                           implementation

  Public icons/metadata                       Pending        Pending        ---            Original/licensed

  3D assets                                   Pending        Pending        ---            Licence/provenance and
                                                                                           performance

  Screenshots                                 Pending        Pending        ---            Actual application,
                                                                                           redacted

  Demo video                                  Pending        Pending        ---            Maximum three minutes
  ---------------------------------------------------------------------------------------------------------------

------------------------------------------------------------------------

# 18. Design and 3D review status

  -----------------------------------------------------------------------------------
  Screen /         Implemented   Visual      Responsive   Accessibility   Evidence
  experience                     review      review       review
  ---------------- ------------- ----------- ------------ --------------- -----------
  Landing page     Pending       Pending     Pending      Pending

  Overview         Pending       Pending     Pending      Pending

  Group workspace  Pending       Pending     Pending      Pending

  Contribution     Pending       Pending     Pending      Pending
  request

  Payment          Pending       Pending     Pending      Pending
  QR/status

  Treasury         Pending       Pending     Pending      Pending

  Activity         Pending       Pending     Pending      Pending
  timeline

  Settings         Pending       Pending     Pending      Pending

  3D MOSAIC hero   Pending       Pending     Pending      Pending

  3D progress      Pending       Pending     Pending      Pending
  visual

  WebGL fallback   Pending       Pending     Pending      Pending

  Reduced-motion   Pending       Pending     Pending      Pending
  mode
  -----------------------------------------------------------------------------------

Record screenshots and actual viewport sizes. Do not use generated
mockups as evidence.

------------------------------------------------------------------------

# 19. Repository cleanliness status

  Check                                  Status    Evidence
  -------------------------------------- --------- ----------
  One package manager                    Pending
  Lockfile matches manifest              Pending
  Clean install                          Pending
  No broken imports                      Pending
  No circular dependency issue           Pending
  No abandoned placeholder files         Pending
  No dead UI controls                    Pending
  No unused dependencies                 Pending
  No unexplained TypeScript `any`        Pending
  No `.env` committed                    Pending
  No secrets in Git history              Pending
  Build/cache outputs ignored            Pending
  Linux case-sensitive paths checked     Pending
  README commands verified               Pending
  Environment docs match validator       Pending
  Migrations apply from empty database   Pending
  GitHub workflow YAML valid             Pending
  Public assets licensed                 Pending
  3D asset provenance recorded           Pending
  No stale docs                          Pending

------------------------------------------------------------------------

# 20. Continuous update log

Record meaningful changes here.

  -----------------------------------------------------------------------------------
  Date           Area changed   Files updated         Tests/evidence   Status
  -------------- -------------- --------------------- ---------------- --------------
  Initial        Project        `AGENTS.md`,          No product       Baseline
  baseline       control files  `PLAN.md`,            implementation
                 created        `PROJECT_STATUS.md`   claimed

  -----------------------------------------------------------------------------------

After every phase, append an entry and update the relevant status
tables.

------------------------------------------------------------------------

# 21. Release evidence register

  Release item               Status         Evidence / URL / hash
  -------------------------- -------------- -----------------------
  Final lint                 Not run
  Final typecheck            Not run
  Unit tests                 Not run
  Integration tests          Not run
  E2E tests                  Not run
  Visual/responsive review   Not run
  Accessibility review       Not run
  Secret scan                Not run
  Dependency audit           Not run
  Static analysis            Not run
  Migration validation       Not run
  Production build           Not run
  Docker build               Not run
  Git diff review            Not run
  Git commit                 Not started
  Git push                   Not started
  Pushed commit verified     Not started
  Deployment                 Not started
  HTTPS                      Not verified
  Health endpoint            Not verified
  Live smoke tests           Not run
  Backup/restore             Not tested
  Rollback                   Not tested

------------------------------------------------------------------------

# 22. Current release declaration

**Current state: NOT STARTED / NOT VERIFIED.**

Do not change this declaration until the complete release acceptance
checklist in `PLAN.md` has evidence.

When ready, record: - Version. - Commit hash. - Test summary. - Security
summary. - Deployment URL. - Smoke-test evidence. - Known limitations. -
Handover completion.

A truthful project status is mandatory.

</details>
