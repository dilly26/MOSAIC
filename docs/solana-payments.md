# Devnet payments

## Read-only mainnet activity

The history reader accepts [legacy, v0 and v1](https://solana.com/developers/cookbook/transactions/versions) parsed transaction details. This scope applies only to reading balances.

For a configured treasury address, the service verifies mainnet identity before asking for [three recent finalized transactions](https://solana.com/docs/rpc/http/getsignaturesforaddress). For each [transaction](https://solana.com/docs/rpc/http/gettransaction) it matches the slot, signature, success state and wallet index in the [resolved account list](https://solana.com/developers/docs/rpc/json-structures). It subtracts integer pre-balances from post-balances at that index. Net SOL changes can include fees or rent even on failed transactions. This view cannot establish a contribution or identify the payer. It excludes token-account history that does not mention the wallet.

Results are shared by public address for one minute, including unavailable responses. A missing transaction detail leaves the change unavailable. Explorer links open a public third-party service. No wallet connection or private keys are required for history. Download wallet CSV exports the displayed snapshot for up to 15 minutes. The total is withheld if any net change is unavailable.

## Test transfer requests
Scan payment QR appears for members with payment access when a devnet request is open. Scanned text must exactly match a current, unexpired request on the group page. Review shows the stored purpose, amount and recipient. Scanning does not open arbitrary links, sign or send. Refresh if a request was just created on another device. The server rechecks membership, request status and expiry for connected-wallet preparation. External wallets cannot enforce MOSAIC expiry or network selection.

Scan address QR accepts a bare public address or a simple solana address URI without parameters. Confirm the preview before filling Settings or the test payment recipient. The camera starts only on request. Local decoding uses jsQR 1.4.0 (Apache 2.0, license included in the lazy-loaded bundle). Use HTTPS or loopback for camera access. PNG, JPEG and WebP images up to 5 MB are processed in the browser.
Open Contributions and select Test a SOL payment. Only one request form expands at a time. After creating a request, review its amount and address. Connect one wallet at a time. The connected payment button is unavailable for the receiving account. An account change during preparation stops the signing prompt. After expiry, the page hides the transfer link and QR while still allowing checks for earlier transfers.

Only native SOL transfers on devnet are enabled. The wallet section discovers Wallet Standard providers that advertise solana:devnet. Connection reads the public account and balance. An eligible account can review a legacy transfer in its own wallet. The server generates unsigned bytes from a stored request and the recent blockhash. No signing key belongs on the server.

Alternatively use a [transfer URI](https://solana.com/developers/docs/tools/solana-pay/specification/version1-1) or its QR. This URI does not enforce a network. Select devnet in the wallet before opening it and cancel if the wallet indicates any other network. Check recipient and amount. Choose Check payment after finality. Only paste a signature manually if needed. Verification supports legacy and v0 devnet transactions. No SPL or Token-2022 transfer is credited. See [verification](payment-verification.md).
