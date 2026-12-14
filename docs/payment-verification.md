# Verification
Each SOL request fixes group, creator, recipient, nine decimals, lamports, native mint identity, network, exact quantity, expiry and a random 32-byte reference. No fiat exchange rate is implied.

1. Confirm active membership and load the request. When a signature is supplied, validate it. Otherwise query up to three finalized signatures by the stored payment reference via [getSignaturesForAddress](https://solana.com/docs/rpc/http/getsignaturesforaddress). Independently verify each candidate until one matches. For older transactions use manual entry. No candidate leaves the request pending.
2. Query [genesis](https://solana.com/docs/rpc/http/getgenesishash) and [finalized transaction](https://solana.com/docs/rpc/http/gettransaction). Null remains pending. RPC errors leave the ledger unchanged.
3. Require successful execution, matching signature, valid block time, native System transfer, signed source, writable recipient, read-only reference, exact instruction amount and exact recipient balance increase. Only leading compute budget instructions are accepted. Unsupported instruction combinations fail closed.
4. Recheck group authority and request state in a transaction. The database rejects repeated parent resolutions and reuse of a credited signature. Only Payment confirmed records a devnet credit. Failed, expired and mismatched checks leave the request uncredited. Late checking uses block time.

A signature identifies a transfer. The person submitting it is recorded as the checker. Wallet addresses do not establish real-world identity.

For a devnet receipt, issuance and checking both fetch the finalized transfer again. The receipt binds its issue time and the observed Solana block time. Checking also compares the request amount, recipient and reference with the credited event, verifies the same block time and displays the sender, destination, and Explorer link. An unavailable RPC cannot produce a successful check. No real-time response deadline is guaranteed. File scans never post credits. Manual records are explicitly identified and have no on-chain verdict.
