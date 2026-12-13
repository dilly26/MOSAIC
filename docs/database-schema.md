# Database
PGlite executes the idempotent migrations in numeric order at startup. Extend the explicit file list in src/server/db.ts for future changes.

- users hold a lowercase unique handle and salted scrypt digest. sessions link a token hash to one user for seven days.
- groups store a single fiat currency, goal in cents or paise, optional due date, optional mainnet address and archive state.
- members use a composite group/user key and one of four roles. invites contain a hash, role and 24-hour expiry. Joining consumes the row in the membership transaction.
- events use a monotonic sequence, member reference, optional same-group parent, exact numeric base units, JSON details and optional globally unique signature. Triggers reject updates and deletes. Unique indexes constrain credits, reference reuse and decisions.
- receipts link one re-encoded JPEG to an expense event by group and event. Private downloads require membership.

Expenses credit the payer and debit participants. Sort UUIDs before allocating largest fractional remainders. Match debtors to creditors in UUID order. A reversal excludes its original from recomputation without deleting it. Settlement entries represent a manager recording an external transfer.
