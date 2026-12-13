# Security boundaries
Treat the client, uploads, RPC and market responses as untrusted. Same-origin form checks, HttpOnly SameSite cookies, HTTPS-only production origin, CSP, no-store, parameterized SQL and output escaping protect the server boundary. Sessions and invitations use random 256-bit secrets stored as SHA-256 hashes. Passwords use scrypt with a unique salt, N 131072, r 8, p 1.

All group access goes through server transactions checking membership. No public group endpoint exists. Owners manage access. Treasurers and owners request contributions, review another person's report, record settlements and reverse entries. Members can submit reports and expenses. Viewers have read access. The embedded database has no network listener or separate RLS policies. Filesystem access bypasses application permissions.

Apply ingress limits by actual client address before proxying. Process-level limits use the socket address and reset each minute. Limit uploads to JPEG or PNG, 2 MB and 16 megapixels. Protect backups and avoid logging bodies, cookies, addresses or tokens. Review dependencies, provider plans and access policies before launch.
