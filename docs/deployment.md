# Single-instance deployment
The optional MOSAIC_PROXY_IP is the exact address of the trusted proxy as seen by the container. Leave it empty for socket-based throttling. Behind a verified single HTTPS proxy, configure `proxy_set_header X-Real-IP $remote_addr;` in nginx and restrict the upstream socket to that proxy before enabling this setting. Verify the address after container network changes and check that two clients have independent limits. A shared gateway must not accept traffic from untrusted local processes.
Obtain host approval and preserve existing services. Use one persistent volume with exclusive access. Build with docker compose build after setting APP_URL to the exact external HTTPS origin. Use a server-side secret store for optional COINGECKO_API_KEY (Pro) and HTTPS RPC URLs. SOLANA_RPC_URL must resolve to devnet. MAINNET_RPC_URL is read-only. NODE_ENV is production in the image and test only for isolated tests.

Stop the existing process before snapshotting the complete data volume. Record image digest and schema versions. Test the snapshot in an isolated environment. The build compiles public pages with Next.js and packages them with the Node service. Run the packaged service for the full app. Start with docker compose up -d. Migrations run on startup. The application binds only to host loopback via Compose. Proxy HTTPS to 127.0.0.1:3000 preserving Origin. Limit body size and rate at ingress, enable certificate renewal, disable request-body logging and monitor /health for HTTP 200 and database availability.

Test sign-in, isolation, invitations, approvals, splits, export, treasury, QR and a funded devnet transfer. Check mobile, logs and restart persistence. On failure stop writes, retain the failed volume for reconciliation, restore the pre-migration snapshot into a separate volume and start the previous pinned image. Reconcile any intervening records before reopening access. Do not run two servers on the same volume.

## Cold backup and restore

1. Block new traffic and let in-flight requests finish. Record the current image digest, migration files, UTC time and a private reconciliation record of the latest entries and totals by currency.
2. Stop the service with `docker compose stop -t 120 mosaic` or press Ctrl+C once in the foreground local server. Wait for a clean exit. If the process was killed or reported a storage error, keep the affected volume for investigation and retain the last known good backup.
3. Snapshot the entire stopped volume mounted at `/app/data`. For local installations copy the complete directory selected by the launcher. Keep ownership and permissions intact. Store a checksum and an encrypted copy outside the application host. Limit access because the snapshot includes credentials, sessions, private records and receipts.
4. Verify the checksum. Restore to a new empty volume in an isolated environment. Mount it at the same path, then start a single instance of the matching application image. Startup reapplies its migrations. Keep the original snapshot unchanged.
5. Check `/health`, member access, latest ledger entries, totals and receipt downloads against the reconciliation record. Restart cleanly and repeat. Record elapsed time and the last recovered entry. Before reopening a restored service, reconcile later writes including password and access changes. Invalidate restored sessions, recovery codes and invitations so revoked access stays revoked.

Run `node --test tests/integration/persistence.ts` from the repository root to rehearse locally. The test uses separate Node processes, the application migrations and a temporary database. It compares the owner, group and ledger after a clean restart and after restoring a copy made while the database was closed. It also checks that both copies accept new entries. This rehearsal leaves existing workspaces untouched. Recovery after forced termination and recovery on the chosen production host require separate checks.

## Keys and encrypted archives
Production startup requires MOSAIC_DATA_KEY supplied by the server secret manager as 64 hexadecimal characters generated from 32 random bytes. The development fallback creates an ignored .mosaic-data.key. Preserve this separately in an access-controlled location. Never replace a key on an existing database. The fingerprint rejects mismatched keys.

For small stopped PostgreSQL volumes use scripts/backup.mjs with a separate MOSAIC_BACKUP_KEY of 32 random bytes encoded in hex. The archive and its destination must be outside the volume. Use an unused path on a private encrypted disk. Examples assume both keys are already configured securely.

    node scripts/backup.mjs backup data-local ../mosaic.mosaic-backup
    node scripts/backup.mjs restore ../mosaic.mosaic-backup ../restored-ledger

The archive limit is 256 MiB including metadata. Restore into a new directory and follow the rehearsal above before putting it into service. The original data key is still needed after restore.
