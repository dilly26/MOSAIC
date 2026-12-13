# Devnet payments

## Read-only mainnet activity

The history reader accepts [legacy, v0 and v1](https://solana.com/developers/cookbook/transactions/versions) parsed transaction details. This scope applies only to reading balances.

For a configured treasury address, the service verifies mainnet identity before asking for [three recent finalized transactions](https://solana.com/docs/rpc/http/getsignaturesforaddress). For each [transaction](https://solana.com/docs/rpc/http/gettransaction) it matches the slot, signature, success state and wallet index in the [resolved account list](https://solana.com/developers/docs/rpc/json-structures). It subtracts integer pre-balances from post-balances at that index. Net SOL changes can include fees or rent even on failed transactions. This view cannot establish a contribution or identify the payer. It excludes token-account history that does not mention the wallet.

Results are shared by public address for one minute, including unavailable responses. A missing transaction detail leaves the change unavailable. Explorer links open a public third-party service. No wallet connection or private keys are required for history.

## Test transfer requests
Only native SOL transfers on devnet are enabled. The wallet section discovers Wallet Standard providers that advertise solana:devnet. Connection reads the public account and balance. An eligible account can review a legacy transfer in its own wallet. The server generates unsigned bytes from a stored request and the recent blockhash. No signing key belongs on the server.

Alternatively use a [transfer URI](https://solana.com/developers/docs/tools/solana-pay/specification/version1-1) or its QR. This URI does not enforce a network. Select devnet in the wallet before opening it and cancel if the wallet indicates any other network. Check recipient and amount. Choose Check payment after finality. Only paste a signature manually if needed. Verification supports legacy and v0 devnet transactions. No SPL or Token-2022 transfer is credited. See [verification](payment-verification.md).
