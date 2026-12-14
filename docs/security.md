# Security boundaries
Production can use MOSAIC_PROXY_IP for a single immediate proxy. Only configure this behind exclusive, private ingress that always overwrites X-Real-IP with the original connection address. Requests from that peer with missing or malformed client addresses are rejected except for health probes. Other peers cannot change their rate limits with headers. Leave the value empty if the proxy boundary is uncertain.
Registration and password reset require 12–128 characters with an uppercase letter, a lowercase letter and punctuation or a symbol. Existing passwords remain valid for sign-in and recovery code creation.

Treat the client, uploads, RPC and market responses as untrusted. Same-origin form checks, HttpOnly SameSite cookies, HTTPS-only production origin, CSP, no-store, parameterized SQL and output escaping protect the server boundary. Sessions and invitations use random 256-bit secrets stored as SHA-256 hashes. Passwords use scrypt with a unique salt, N 131072, r 8, p 1.

All group access goes through server transactions checking membership. No public group endpoint exists. Owners manage access. Treasurers and owners request contributions, review another person's report, record settlements and reverse entries. Members can submit reports and expenses. Viewers have read access. The embedded database has no network listener or separate RLS policies. Filesystem access bypasses application permissions.

Apply ingress limits by actual client address before proxying. Process-level limits use the socket address and reset each minute. Only the file checker accepts uploads, capped at 1 MB per PNG and 1,020,000 bytes per multipart request. The server checks the original bytes without rendering the uploaded image. Protect backups and avoid logging bodies, cookies, addresses or tokens. Review dependencies, provider plans and access policies before launch.

## Encryption and manual changes
The server encrypts new group names, wallet addresses, event notes and event details with AES-256-GCM using a fresh 12-byte nonce per value. Associated data binds each value to its record. Legacy records and attachments retain their original storage format.

Each financial record has a random UUID. The server derives a dedicated authentication key with HKDF-SHA256 from the storage key. A private PNG chunk carries the record ID, issue time, block time and HMAC-SHA256 tag. The timing-safe check covers the original image, signed metadata and current group, actor, amount, currency, event details and references. A visible pattern is decoration only. Anyone with the key and database can forge files. Protect both, including backups. Losing the key prevents verification. The tag authenticates a record without hiding the visible contents or establishing who presented a copy.

This is server-side encryption. Handles, roles, membership, amounts, currency, dates, transaction signatures, indexed references and record identifiers remain visible to the database. Blockchain transactions are public. CSV and print exports contain readable data. Use encrypted storage for the entire volume, isolated backups and controlled access to exports. A local key beside a database cannot protect against compromise of the whole computer.

Keep changes manual. The local workflow definitions are manually invoked and do not grant source-write permissions. Review dependencies and action digests before approving updates. Removing the schedule does not disable repository-level security update settings. Check those separately before publication.
