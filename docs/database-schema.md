# Database
PGlite executes the idempotent migrations in numeric order at startup. Extend the explicit file list in src/server/db.ts for future changes.

- users hold a lowercase unique handle and salted scrypt digest. Migration 003 adds nullable `recovery_hash` for a single SHA-256 recovery code digest. Generating a code replaces the digest. Resetting the password consumes it and removes all sessions for the user in the same transaction. Sessions normally link a token hash to one user for seven days.
- groups store a single fiat currency, optional goal in cents or paise, optional due date, optional mainnet address and archive state.
- members use a composite group/user key and one of four roles. Migration 004 adds `suspended`, initially false for every membership. A check constraint protects the owner. Only the owner can suspend or restore another member. Both actions append an event. Restoration reinstates the previous role.
- invites contain a hash, role and 24-hour expiry. Joining consumes the row in the membership transaction. A suspended account retains its membership row and cannot rejoin using another invitation.
- events use a monotonic sequence, member reference, optional same-group parent, exact numeric base units, JSON details and optional globally unique signature. Triggers reject updates and deletes. Unique indexes constrain credits, reference reuse and decisions.
- receipts contains only legacy attachments. Viewers cannot download them. Authenticated PNG files are generated on demand from existing events. Checking a file creates no database row.

Suspended users lose access to that group and are excluded from new expense splits. Their previous entries still count toward debts, contributions and settlement calculations. Managers can record settlements for existing debts during suspension.

Expenses credit the payer and debit participants. Sort UUIDs before allocating largest fractional remainders. Match debtors to creditors in UUID order. A reversal excludes its original from recomputation without deleting it. Settlement entries represent a manager recording an external transfer.

Migration 005 adds the storage key fingerprint and sealed flags for groups and receipt images. New ledger details contain an encrypted payload plus the reference or request ID required by existing uniqueness checks. New event notes reside inside the authenticated payload. Old records keep their original representation.

Migration 006 allows a null goal. Existing amounts stay intact and any specified goal must remain positive. Clearing the field also clears the target date. Edits append a group update without modifying historical payments.
