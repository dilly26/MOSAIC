# Launch MOSAIC on Oracle Cloud

Use this handoff with an operator who has access to the release and the selected tenancy. The instructions assume one dedicated Linux VM and a host Nginx proxy. They do not establish that the app is deployed.

## Copy into Work Mode

If the release has not been published yet, attach the tested source ZIP with its SHA-256 checksum and use it for private rehearsal only. Verify the checksum before unpacking into a new isolated directory. Initialize a temporary Git repository there so the repository inspection script can enumerate files. Use the checksum as the rehearsal build identifier. Record any differences from the eventual public release and rerun the checks against the final commit before public cutover.

```text
Prepare MOSAIC for Oracle Cloud Infrastructure. Follow docs/oracle-launch.md in full. Read AGENTS.md, PLAN.md, PROJECT_STATUS.md, DECISIONS.md, docs/deployment.md, docs/security.md and docs/known-limitations.md before changing anything. Use the attached checksum-verified source ZIP for private rehearsal if provided. Before public launch obtain the verified full release commit and match it against the public main branch at https://github.com/dilly26/MOSAIC.git. Do not deploy a stale development snapshot.

Check which access and approvals already exist. Bundle missing decisions into one request. I will sign in privately and handle MFA, wallet approval and secret entry. Never ask me to paste secrets into chat. Use only the approved tenancy, compartment, region, host, hostname, admin access path and budget. Default to zero new charges. Confirm the exact resource plan and cost before provisioning. Ask separately for any unapproved DNS change, public exposure, paid resource, replacement or downtime. Preserve unrelated systems and all existing records. No security bots, source pushes, mainnet transfers or video uploads.

Run the checks below and resolve failures before public cutover. If a fix changes source, return it for a new tested release and verify the new commit before deploying. Use a single persistent server with HTTPS, isolated secrets, an encrypted ledger and a tested backup. Validate the public URL from outside the VM on desktop and mobile. Continue independent work if blocked. Report each blocker and the exact missing input. Never substitute mock data for live evidence.

Deliver the URL, source commit, image ID, UTC deployment time, migration evidence, sanitized test results, backup and restore results, rollback procedure and remaining limitations. Update PLAN.md and PROJECT_STATUS.md with evidence. Mark launch blocked until all required checks pass. Never include private addresses, credentials, user data or authentication codes in the report.
```

## 1. Verify the release privately

Use a clean Linux checkout at the approved commit with the Node version from `.nvmrc`. Verify `git rev-parse HEAD` against `git ls-remote origin refs/heads/main`. Review local changes, history for secrets and the actual Docker build context. Keep development databases, login files and test wallets off the host. In a disposable test environment run

```sh
npm ci
npx playwright install --with-deps chromium
npm run gate
npm audit --audit-level=moderate
node scripts/live.mjs
docker build --pull -t "mosaic:$(git rev-parse HEAD)" .
```

Verify that the exact host architecture supports the runtime image and native modules. Review dependency and container findings. Rehearse the funded devnet workflow below on an isolated instance before opening public access. Record actual results. Public read checks cannot establish that signing works.

## 2. Prepare the approved host

- Check tenancy limits, available capacity and costs including storage, IP addresses, traffic and backups. Use an approved [Compute instance](https://docs.oracle.com/en-us/iaas/Content/Compute/Tasks/launchinginstance.htm) and a stable [public IP](https://docs.oracle.com/en-us/iaas/Content/Network/Tasks/managingpublicIPs.htm). Confirm the subnet route to the internet gateway. Keep the service private during setup.
- Review **all** [security lists and network security groups](https://docs.oracle.com/en-us/iaas/Content/Network/Concepts/securityrules.htm) and the host firewall. Restrict administration to an approved source or bastion using SSH keys. On cutover allow only HTTP and HTTPS for public web traffic. Keep port 3000, databases and container management private. Check both IPv4 and IPv6. Verify outbound DNS, time sync and HTTPS for certificates and providers.
- Use a patched host, a maintained Docker Engine version 28 or newer and the Compose plugin. Older versions have a [loopback publishing caveat](https://docs.docker.com/engine/network/port-publishing/). Confirm Docker's named volume resides on [encrypted persistent storage](https://docs.oracle.com/en-us/iaas/Content/Block/Concepts/blockvolumeencryption.htm) with sufficient space. Preserve storage across VM replacement through independent backups. The Compose volume is local to this Docker host.

## 3. Start one server

Use a stable Compose project name. Check for existing projects, volumes and listeners before starting. On upgrades preserve the existing project and ledger volume identity. Drain traffic, stop cleanly and back up before running migrations. Never run two instances on a ledger or use `down -v`.

Have the host secret manager populate a private runtime file outside the checkout, readable only by the operator account (mode 0600). Keep the working shell free of conflicting variables because [shell values take precedence](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/). Restrict Docker access to trusted admins who can read container environment values. Avoid shell tracing, unfiltered inspection and rendered Compose configuration.

| Variable | Production value |
| --- | --- |
| `APP_URL` | Exact HTTPS origin with no path, query or fragment |
| `MOSAIC_DATA_KEY` | Stable 32 random bytes encoded as 64 hex characters. Store a protected recovery copy separately. Reuse the original for restores |
| `SOLANA_RPC_URL` | Trusted HTTPS devnet RPC |
| `MAINNET_RPC_URL` | Trusted HTTPS mainnet RPC for read-only treasury data |
| `COINGECKO_API_KEY` | Optional Pro credential. Verify endpoint access, attribution, quotas and display rights |
| `MOSAIC_PROXY_IP` | Initially unset. Configure only after the peer check below |

The image sets production mode. Keep the separate archive key, `MOSAIC_BACKUP_KEY`, out of the app container. The following Bash example assumes a fresh, dedicated project and a runtime file at the stated path. Build on the target architecture. Use the same tested image for launch, retaining the previous image by immutable ID before any rebuild.

```bash
dc() { docker compose -p mosaic --env-file /etc/mosaic/runtime.env "$@"; }
dc config --quiet
dc build --pull mosaic
dc up -d --no-build --wait mosaic
dc ps
curl --fail --silent --show-error http://127.0.0.1:3000/health
cid=$(dc ps -q mosaic)
docker inspect --format '{{.Image}} {{range .Mounts}}{{.Name}} {{.Destination}}{{end}}' "$cid"
```

Expect HTTP 200 with `{"ok":true}` and a writable volume at `/app/data`. Migrations run at startup. Check the release migration list against `src/server/db.ts` and review sanitized startup errors. The earlier build tests packaging. Record the actual Compose image ID, test that image privately and keep it unchanged through cutover. Use the full service, including authenticated routes and persistence.

## 4. Configure HTTPS and verify the proxy

For a direct internet connection to host Nginx, configure the precise hostname, reject unknown hosts and use a valid certificate with tested renewal. Apply the approved DNS changes only after checking existing records and rollback values. Publish an AAAA record only if IPv6 works. Redirect HTTP to HTTPS and retain the certificate challenge path if needed.

Apply [per-client limits](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html) including stricter authentication and recovery limits. Test ordinary login, signup and receipt checks under expected load. Keep request bodies, query strings, cookies and sensitive headers out of logs. Disable proxy caching. Within the HTTPS location use these [proxy settings](https://nginx.org/en/docs/http/ngx_http_proxy_module.html) and retain the browser's original Origin header.

```nginx
client_max_body_size 1020000;
proxy_pass http://127.0.0.1:3000;
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-Proto https;
proxy_set_header X-Forwarded-For "";
proxy_set_header Forwarded "";
```

Validate with `nginx -t` before reloading. Keep the app private while checking the immediate peer. The proxy overwrites the incoming client IP. Only trust it if the host is dedicated, other local callers are trusted, and the sole ingress path is controlled. With additional proxies, review the entire trust chain first.

Use [formatted inspection](https://docs.docker.com/reference/cli/docker/inspect/) to find the bridge gateway. Compare it with the actual socket peer seen by the app. This Bash check opens a temporary host loopback connection and inspects only established connections on the container's app port. Run privately with no user traffic and administrator access to the network namespace.

```bash
cid=$(dc ps -q mosaic)
docker inspect --format '{{range .NetworkSettings.Networks}}{{println .Gateway}}{{end}}' "$cid"
pid=$(docker inspect --format '{{.State.Pid}}' "$cid")
(
  exec 3<>/dev/tcp/127.0.0.1/3000
  sudo nsenter -t "$pid" -n ss -Htn state established '( sport = :3000 )'
)
```

Confirm the observed peer using a request through Nginx as well. Only set `MOSAIC_PROXY_IP` to that exact verified peer, never a range or a visitor's address. If uncertain leave it unset. Clients behind the proxy will share application limits, so test capacity and retain edge limits. After draining connections run `dc stop -t 120 mosaic`, confirm a clean shutdown, then run `dc up -d --no-build --wait mosaic` with the updated environment. Verify the same image ID and volume. Repeat the peer check after network changes. Check that client-supplied headers cannot select the limiter identity. Exercise login through the proxy because the health route bypasses client address validation.

## 5. Prove recovery and public access

1. Follow [cold backup and restore](deployment.md). Rehearse a stopped snapshot, encrypted off-host copy, checksum verification and isolated restore with the original data key. The small archive script runs from the source checkout and caps archives at 256 MiB. Check restored permissions, group totals and receipt verification. Rehearse restart and rollback before accepting real records.
2. Use private, labelled accounts to test signup, login, invitations, role changes, Viewer restrictions, independent approval, split expenses, signed file verification, rejection of edited files and CSV export. Confirm records survive a graceful restart. Check real market timestamps, source links, pool details and read-only mainnet balances.
3. Follow [devnet payments](solana-payments.md). Have the owner of a funded test wallet explicitly review and sign only on devnet. Check amount, recipient, reference, finality and block time. Verify the original receipt and repeat the check to confirm a single event and unchanged savings total. Never collect wallet keys.
4. Open the approved URL from a fresh external browser. Verify DNS, HTTPS, redirects, security headers, secure cookies, public pages, health, private routes, mobile layout and QR camera permissions. Repeat key workflows through the public origin. Check sanitized logs, uptime, disk usage, certificate renewal and backup alerts.
5. If a check fails, restrict traffic, preserve evidence and stop writes. Restore the previous image with a compatible snapshot on a separate volume, reconcile later writes and revoke stale access before reopening. For an initial launch keep access restricted until fixed. Report any missing evidence explicitly.
