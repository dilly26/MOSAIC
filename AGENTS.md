# MOSAIC --- Codex Repository Instructions

## 1. Purpose and authority

This repository contains **MOSAIC**, an independent consumer application
for collaborative money management, shared payments, expense
coordination and transparent group treasury information.

The project is intended to become a complete, reliable, secure and
deployable product. These instructions govern all work performed in this
repository.

Before making changes, read:

1.  `AGENTS.md`
2.  `PLAN.md`
3.  `PROJECT_STATUS.md`
4.  `DECISIONS.md`, if present
5.  Relevant technical documentation under `docs/`

`PLAN.md` is the authoritative execution roadmap. `PROJECT_STATUS.md` is
the factual record of progress and evidence. Update both as work
proceeds.

## 2. Product identity and public presentation

Present MOSAIC as an independent, standalone product.

The application, source code, public README, user interface, metadata,
screenshots, documentation and commit messages must not contain outside
promotional framing, third-party branding, award information or
promotional copy.

Do not insert external event branding, badges, logos or promotional text
into the product.

Use CoinGecko as a data provider where relevant and attribute its data
according to its official attribution requirements. This is a technical
data-source attribution, not a product endorsement.

## 3. Product definition

MOSAIC helps groups coordinate money in one transparent workspace.

Target users include: - Students and shared accommodation groups. -
Families and households. - Friends and travel groups. - Clubs and
associations. - Community organisations. - NGOs and volunteer groups. -
Freelancers and small businesses.

Core functions: - Create and manage groups. - Invite members and assign
roles. - Set shared goals and contribution targets. - Create
contribution requests. - Accept supported Solana token payments. -
Independently verify on-chain payments. - Record off-chain contributions
separately. - Create and split shared expenses. - Calculate balances and
settlements. - Maintain an auditable Collective Money Ledger. - Display
treasury balances and CoinGecko market context. - Export financial
records.

MOSAIC is non-custodial. It does not hold private keys, control funds,
promise returns, guarantee liquidity or stabilise markets.

## 4. Mandatory engineering principles

### 4.1 Build real functionality

-   Do not stop at plans, mock-ups, static dashboards or placeholder
    screens.
-   Every visible control must have a working action or be clearly
    disabled with an explanation.
-   Do not fabricate users, balances, prices, transactions,
    confirmations, API responses, screenshots or test results.
-   Demo fixtures must be isolated and visibly labelled.
-   Do not claim a feature is complete until it has been tested and its
    evidence recorded.
-   Prefer a smaller, fully working feature set over many incomplete
    features.

### 4.2 Preserve repository integrity

-   Inspect Git status before editing.
-   Do not overwrite unrelated files or projects.
-   Do not delete user work without explicit permission.
-   Do not force-push.
-   Do not rewrite shared Git history.
-   Do not commit secrets, private data, generated caches or local
    environment files.
-   Keep the lockfile consistent with the selected package manager.
-   Use migrations for database schema changes.

### 4.3 Keep architecture coherent

-   Separate UI, business logic, data access, authentication, ledger
    logic and blockchain verification.
-   Use strict TypeScript.
-   Validate untrusted input at system boundaries.
-   Validate external API responses at runtime.
-   Use typed domain models.
-   Avoid unnecessary microservices and dependencies.
-   Keep functions small, testable and single-purpose.
-   Centralise currency and token arithmetic.
-   Do not duplicate business rules across frontend components.

### 4.4 Financial correctness

-   Store fiat values as integer minor units where appropriate.
-   Store token quantities as integer base units or exact decimal
    strings.
-   Never use binary floating-point for ledger arithmetic.
-   Keep currency codes with all fiat values.
-   Keep token mint, network and decimals with token quantities.
-   Define deterministic rounding and remainder allocation.
-   Never silently combine different currencies.
-   Use adjustment or reversal entries instead of silently rewriting
    financial history.
-   A pending payment is not a verified payment.
-   A self-reported payment is not an on-chain payment.
-   A reference market price is not cash or guaranteed executable value.

## 5. CoinGecko data rules

CoinGecko is a meaningful market-data dependency for token valuation and
treasury intelligence.

-   Read current official documentation before implementing endpoints.
-   Verify endpoint path, parameters, plan access, authentication and
    response schema.
-   Use token mint/provider identity, not ticker symbol alone.
-   Keep API credentials server-side.
-   Never use a public frontend environment variable for a secret key.
-   Never print keys in logs, terminal output, errors or screenshots.
-   Respect rate limits.
-   Use endpoint-appropriate caching.
-   Preserve provider timestamps and retrieval timestamps.
-   Label data as fresh, cached, stale, unavailable or unsupported.
-   Do not substitute zero for missing data.
-   Do not present fixtures as live data.
-   Do not equate pool reserves with guaranteed executable liquidity.
-   Do not naively double-count pool liquidity.
-   Do not describe provider trust signals as a full security audit.
-   Attribute CoinGecko/GeckoTerminal data according to the official
    guide.
-   Do not imply provider endorsement.

All market values shown to users must have a source and an appropriate
timestamp or freshness label.

## 6. Solana and payment rules

Use maintained, current Solana libraries and official specifications.
Verify package compatibility before installation.

-   Support wallet connection without requesting seed phrases or private
    keys.
-   Do not store private keys.
-   Do not treat a public wallet address as a verified real-world
    identity.
-   Generate a unique cryptographic reference for each payment request.
-   Bind each request to its group, amount, recipient, token mint,
    network, expiry and quote metadata.
-   Generate QR codes from actual valid payment URIs.
-   Never trust a frontend success callback as proof of payment.
-   Verify transactions independently on the backend through a trusted
    RPC provider.
-   Check network, transaction success, confirmation/finality,
    recipient, mint, amount, reference and request validity.
-   Use exact token base units.
-   Make payment processing idempotent.
-   Enforce database uniqueness for transaction signatures and credited
    payment events.
-   Never credit the same transaction twice.
-   Keep pending, failed, expired, mismatched and verified states
    distinct.
-   Never silently swap tokens or move funds.
-   Never claim a payment has been received until verification succeeds.

Use a safe test network for automated payment tests. Clearly label the
network.

## 7. Ledger and access-control rules

-   Enforce group membership and role permissions on the server and
    database.
-   Do not rely on hiding UI controls as the security boundary.
-   Use secure, expiring, revocable invitations.
-   Store invitation token hashes rather than raw reusable secrets.
-   Keep an audit trail for financial changes.
-   Restrict approval actions to authorised roles.
-   Public pages must expose only explicitly approved fields.
-   Test access isolation between multiple users.
-   Do not silently delete verified financial events.
-   Preserve who created, reported, approved or reversed a record.

## 8. Interface and design rules

The product should feel like a polished, accessible consumer-finance
application.

-   Use a consistent design system.
-   Use clear financial hierarchy and tabular numerals.
-   Keep explanations short and understandable.
-   Avoid clutter, unnecessary jargon and fake live indicators.
-   Use Lucide icons consistently.
-   Build original visual assets.
-   Use third-party assets only when their licences permit the intended
    use.
-   3D must communicate group progress or treasury composition, not
    merely decorate.
-   Lazy-load 3D.
-   Provide a static fallback when WebGL is unavailable.
-   Respect reduced-motion preferences.
-   Dispose of 3D resources correctly.
-   Do not let animation delay financial actions or payment
    verification.
-   Test mobile and desktop layouts.
-   Make all meaningful visual information available in accessible text.

## 9. Security and privacy

-   Keep secrets in server-side environment variables or a secret
    manager.
-   Validate environment configuration at startup without exposing
    values.
-   Implement secure authentication and server-side authorisation.
-   Use database row-level security or an equivalent access-control
    layer.
-   Validate and sanitise inputs.
-   Encode untrusted output.
-   Protect against XSS, CSRF where applicable, injection and insecure
    direct object references.
-   Configure secure headers and an appropriate Content Security Policy.
-   Rate-limit sensitive endpoints.
-   Limit request sizes and upload types.
-   Do not fetch arbitrary user-provided URLs from the server.
-   Redact secrets and sensitive personal data from logs.
-   Scan dependencies and repository history for secrets.
-   Do not collect more personal information than needed.
-   Do not sell user or wallet data.
-   Document data retention and deletion behaviour.

## 10. Testing and quality gates

Before a release, run the project's equivalent of:

``` bash
npm ci
npm run lint
npm run typecheck
npm run test
npm run test:integration
npm run test:e2e
npm run build
```

Adapt commands to the selected package manager, but preserve the checks.

Required test categories: - Unit tests for financial calculations and
domain logic. - Integration tests for database, CoinGecko and Solana
services. - End-to-end tests for primary user journeys. - Access-control
and privacy tests. - Payment verification and idempotency tests. -
Responsive and accessibility checks. - Security and dependency scans. -
Production build verification.

Do not suppress a failure simply to obtain a green build. Record any
skipped test and why it could not run.

For every defect: 1. Reproduce it. 2. Identify root cause. 3. Fix the
cause. 4. Add or update a regression test. 5. Rerun affected tests. 6.
Rerun the release gate.

## 11. Deployment and external actions

-   Prepare reproducible local and production setup.
-   Use migrations, health checks, secure configuration and rollback
    instructions.
-   Do not assume hosting, database, RPC, domain or GitHub access
    exists.
-   Do not provision paid resources without authorisation.
-   Do not change DNS or overwrite an existing deployment without
    explicit permission.
-   Do not expose database ports publicly.
-   Verify the live application after deployment.
-   Never claim deployment succeeded until the actual URL has been
    opened and smoke-tested.

## 12. Git and release rules

GitHub publication is a final release stage, after code, security and
test verification.

Before committing: - Inspect `git status`. - Run `git diff --check`. -
Inspect `git diff`. - Run all release tests. - Scan for secrets. -
Inspect staged files. - Confirm `.env` and credentials are excluded. -
Confirm documentation matches implementation.

Then stage and commit:

``` bash
git add -A
git status
git diff --cached --check
git diff --cached --stat
git commit -m "Release: MOSAIC verified application"
```

Verify the remote and branch:

``` bash
git remote -v
git branch --show-current
git log -1 --oneline
```

Only push to the confirmed intended repository:

``` bash
git push -u origin HEAD
```

Never force-push. Do not create or publish a public repository without
the required user authorisation. Verify the pushed commit on the hosting
service and record the commit hash and URL.

## 13. Documentation and progress management

Maintain: - `PLAN.md` - `PROJECT_STATUS.md` - `DECISIONS.md` -
`README.md` - `docs/architecture.md` - `docs/database-schema.md` -
`docs/coingecko-integration.md` - `docs/solana-payments.md` -
`docs/payment-verification.md` - `docs/treasury-methodology.md` -
`docs/security.md` - `docs/privacy.md` - `docs/testing.md` -
`docs/deployment.md` - `docs/known-limitations.md`

Update `PLAN.md` after each phase. Update `PROJECT_STATUS.md` with
actual evidence, not optimistic estimates.

Use these status values: - Not started. - In progress. - Completed and
verified. - Blocked. - Deferred.

Never mark a task complete merely because code exists.

## 14. Definition of a release-ready product

A release is acceptable only when: - Core group and expense workflows
work. - Payment requests are valid. - On-chain payments are
independently verified. - Duplicate credits are prevented. - Off-chain
and on-chain records are clearly separated. - CoinGecko data powers real
features and has provenance. - The UI is responsive and accessible. - No
unresolved critical security issue remains. - Automated tests and
production build pass. - Deployment configuration is complete. - Live
smoke tests pass when deployment is authorised. - Documentation and
handover details are accurate.

The goal is a usable, maintainable, secure and independently presented
product---not a visual prototype.

## 15. GitHub repository completeness and file standards

Create a clean, complete, maintainable repository. Do not create files
merely to inflate the file count. Every committed file must have a clear
purpose and be maintained.

At minimum, evaluate and create the following files when relevant:

### Root configuration and quality files

-   `package.json`
-   The selected package manager lockfile (`package-lock.json`,
    `pnpm-lock.yaml` or `yarn.lock`, one only)
-   `tsconfig.json`
-   Framework configuration such as `next.config.ts`
-   `eslint.config.mjs`
-   Prettier configuration and `.prettierignore`
-   `.editorconfig`
-   `.gitattributes`
-   `.gitignore`
-   `.nvmrc` or equivalent runtime version declaration
-   `.env.example`
-   `Dockerfile`
-   `docker-compose.yml` where useful
-   `README.md`
-   `CHANGELOG.md`
-   `CONTRIBUTING.md`
-   `SECURITY.md`
-   `LICENSE`, only after the user-approved licence is selected
-   `CODE_OF_CONDUCT.md` if public contributions are invited

### GitHub configuration

-   `.github/workflows/ci.yml`
-   `.github/workflows/security.yml`
-   `.github/workflows/codeql.yml` where supported
-   `.github/workflows/dependency-review.yml` where supported
-   `.github/workflows/release.yml`
-   `.github/workflows/deploy.yml` only after a deployment target is
    selected and authorised
-   `.github/dependabot.yml`
-   `.github/ISSUE_TEMPLATE/bug_report.yml`
-   `.github/ISSUE_TEMPLATE/feature_request.yml`
-   `.github/PULL_REQUEST_TEMPLATE.md`
-   `.github/CODEOWNERS` only when real owners are known

Use maintained GitHub Actions. Pin third-party actions to verified
immutable commit SHAs where practical, and document update strategy. Do
not use unverified action versions. Do not add fake CI badges or
deployment badges.

### Application and source files

-   `app/` or the framework's route directory.
-   `components/` for reusable UI.
-   `src/server/` for server-only services.
-   `src/lib/` for shared domain utilities.
-   `src/types/` and validation schemas.
-   `public/` for original licensed assets, icons and manifest.
-   `tests/unit/`, `tests/integration/`, `tests/e2e/` and visual tests
    where useful.
-   `scripts/` for reproducible checks and maintenance tasks.
-   `docs/` for architecture, API, database, security, privacy, testing
    and deployment documentation.
-   `supabase/migrations/` or the selected database migration directory.

### Web and product metadata

Create and verify, as applicable: - `public/favicon.ico` -
`public/favicon.svg` - App icons in appropriate sizes. -
`public/site.webmanifest` - Open Graph/social preview image created for
MOSAIC. - `robots.txt` and sitemap only for pages intended to be
publicly indexed. - Proper page metadata, title, description and
canonical URL when a production domain exists.

Do not expose private group routes or sensitive information through
search indexing.

### API and data contracts

Where useful, create: - OpenAPI specification for public/server API
contracts. - Database entity relationship diagram. - Mermaid
architecture and payment-flow diagrams. - API endpoint inventory. -
Environment variable reference. - Data retention and backup notes.

Do not publish internal endpoints or schemas that reveal secrets or
private operational details.

## 16. Repository cleanliness and file integrity

The repository must remain structurally clean and reproducible.

-   Use one package manager and one lockfile.
-   Use consistent file naming and import conventions.
-   Keep server-only code out of client bundles.
-   Avoid circular dependencies.
-   Avoid duplicate business logic.
-   Avoid unused dependencies.
-   Avoid dead code and non-functional controls.
-   Avoid unexplained `any`, unsafe casts and suppressed TypeScript
    errors.
-   Avoid empty placeholder files.
-   Avoid abandoned experimental components.
-   Avoid untracked generated assets.
-   Avoid committing `.env`, local databases, logs, caches, build
    output, coverage output, browser traces or node_modules.
-   Do not commit test credentials or personal data.
-   Keep images and 3D assets optimised and licensed.
-   Keep generated files reproducible from source where possible.
-   Ensure all imports resolve on a clean checkout.
-   Ensure case-sensitive paths work on Linux.
-   Ensure the lockfile matches `package.json`.
-   Ensure migrations work from an empty database.
-   Ensure `README.md` commands match actual scripts.
-   Ensure `.env.example` matches the environment validator.
-   Ensure CI commands match local commands.

Add automated repository checks for: - Missing or broken imports. - Type
errors. - Lint errors. - Formatting errors. - Unused dependencies where
tooling supports it. - Secret leakage. - Broken internal documentation
links where practical. - Invalid environment variable references. -
Migration drift where supported.

Do not remove a useful file simply to make the tree look smaller.
Cleanliness means coherent structure and no broken or abandoned
components.

## 17. Visual quality and 3D acceptance standards

A polished, clean, attractive and distinctive interface is a release
requirement.

### Art direction

Use a deliberate visual system: - Light theme with warm off-white/soft
neutral surfaces and deep ink typography. - Optional dark theme with
midnight/graphite surfaces. - Restrained teal/jade for positive actions
and progress. - Muted violet for group identity. - Amber for pending
states. - Coral/red for failed or mismatched states. - Consistent
typography, spacing, grid, radii and elevation. - Clear visual hierarchy
for all financial values. - Tabular numerals for balances. - Short,
plain-language labels.

Do not overuse gradients, blur, glass panels, neon, giant typography or
decorative cards.

### Original 3D presence

Build an original procedural 3D MOSAIC object: a sculptural collection
of interlocking geometric tiles/nodes connected into a coherent whole.
The composition should subtly respond to genuine group contribution
progress. It should feel premium, tactile and calm rather than noisy or
game-like.

Use 3D in meaningful places: - Landing hero: signature MOSAIC object. -
Group overview: collective progress visual. - Treasury: optional
composition visual where it improves understanding.

Do not place large 3D scenes on every page. The 3D must not compete with
core payment and ledger actions.

### 3D technical quality

-   Prefer procedural geometry and original shaders.
-   Keep materials and lighting restrained and consistent.
-   Use instancing or merged geometry where appropriate.
-   Lazy-load and dynamically import scenes.
-   Provide a static SVG/CSS fallback.
-   Respect reduced-motion preferences.
-   Pause or reduce animation when not visible.
-   Dispose geometries, materials and textures.
-   Avoid excessive particle counts and continuous expensive rendering.
-   Test on ordinary laptops and mid-range mobile devices.
-   Keep scene assets licensed and document asset provenance.
-   Provide accessible text equivalents.
-   Never represent simulated activity as actual financial activity.

### Design review cycle

For each major screen: 1. Review layout hierarchy. 2. Review spacing and
alignment. 3. Review typography and financial-value readability. 4.
Review colour contrast. 5. Review loading, empty, partial and error
states. 6. Review keyboard and screen-reader behaviour. 7. Review mobile
and desktop screenshots. 8. Fix visual inconsistencies. 9. Re-run
responsive and accessibility tests.

Capture actual screenshots from the running application at the agreed
viewports. Do not use generated mockups as proof of implementation.

## 18. Continuous update and change-management rules

Update project records whenever a meaningful item changes.

### After every completed task

-   Update its checkbox/status in `PLAN.md`.
-   Record evidence and blockers in `PROJECT_STATUS.md`.
-   Record material architecture/product decisions in `DECISIONS.md`.
-   Update relevant documentation.
-   Add or update tests.
-   Keep the README accurate.

### After a database change

-   Add a migration.
-   Update schema documentation/ERD.
-   Update generated types if applicable.
-   Update seed/test fixtures.
-   Run migration tests and data integrity tests.

### After an API integration change

-   Update service types and runtime schemas.
-   Update API documentation.
-   Update error handling.
-   Update contract/integration tests.
-   Update data provenance and attribution rules.

### After a payment-flow change

-   Update payment state machine documentation.
-   Update verification tests.
-   Test duplicate, wrong-recipient, wrong-mint, wrong-amount and expiry
    cases.
-   Verify idempotency.

### After a UI/design change

-   Update component documentation where relevant.
-   Capture a new screenshot if the screen is part of the release
    evidence.
-   Run responsive and accessibility checks.
-   Verify no dead controls or visual regressions.

### After a dependency change

-   Update the lockfile.
-   Review licence and security impact.
-   Run lint, typecheck, tests and build.
-   Update runtime/dependency documentation if necessary.

### After a deployment change

-   Update deployment instructions.
-   Record deployment version and commit.
-   Run smoke tests.
-   Record health-check evidence and rollback status.

### After every release

-   Update `CHANGELOG.md`.
-   Record release version and commit hash.
-   Record test results.
-   Record known limitations.
-   Verify the public repository and live application if published.

Never leave status files stale or claim completion without evidence.

## 19. Product copy and repository presentation

The product and its repository must present MOSAIC as an independent
application.

Do not include outside promotional names, third-party branding, award
details, submission instructions or promotional badges in: - User
interface. - App metadata. - Public README. - Source comments. - Public
documentation. - Screenshots. - Demo video. - Commit messages. - Release
notes.

Technical data-source attribution is allowed and required where
applicable. Do not imply endorsement by any data provider.

## 20. Final file-by-file review

Before release, inspect the repository tree and verify: - Every required
source/configuration/documentation file exists. - Every file has a clear
purpose. - No required file is empty or stale. - All scripts referenced
in documentation exist. - All environment variables are documented. -
All migrations are included. - All tests are included. - All GitHub
workflows are valid. - All public assets are licensed. - No secret or
private data is committed. - No generated build/cache artefacts are
committed. - No broken import, link or path remains. - The repository
builds from a clean checkout.
