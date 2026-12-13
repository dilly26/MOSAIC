import { type Address, isAddress, isSignature } from "@solana/kit";
import { z } from "zod";
import { check, decimal } from "../lib/money.ts";
import { amount, mainnet, rpc } from "./chain.ts";

const signature = z.string().refine(isSignature);
const slot = z.int().nonnegative();
const result = z.union([
	z.null(),
	z.string().min(1),
	z.record(z.string(), z.unknown()),
]);
const item = z.object({
	signature,
	slot,
	err: result,
	confirmationStatus: z.literal("finalized"),
	blockTime: z.int().nonnegative().max(8640000000000).nullable(),
});
const balance = amount.refine((n) => n <= 18446744073709551615n);
const transfer = z.object({
	slot,
	transaction: z.object({
		signatures: z.array(signature),
		message: z.object({
			accountKeys: z.array(z.object({ pubkey: z.string().refine(isAddress) })),
		}),
	}),
	meta: z.object({
		err: result,
		preBalances: z.array(balance),
		postBalances: z.array(balance),
	}),
});
const options = { commitment: "finalized" };
const timestamp = (seconds: number) =>
	new Date(seconds * 1000).toISOString().replace("T", " ").slice(0, 19) +
	" UTC";

async function change(wallet: Address, row: z.infer<typeof item>) {
	try {
		const tx = transfer.parse(
			await rpc(true, "getTransaction", [
				row.signature,
				{
					...options,
					encoding: "jsonParsed",
					maxSupportedTransactionVersion: 1,
				},
			]),
		);
		check(
			tx.slot === row.slot && tx.transaction.signatures[0] === row.signature,
		);
		const { err, preBalances, postBalances } = tx.meta;
		check((err === null) === (row.err === null));
		// jsonParsed includes resolved lookup-table keys in balance order.
		const keys = tx.transaction.message.accountKeys.map((k) => k.pubkey);
		const index = keys.indexOf(wallet);
		check(
			index >= 0 &&
				index === keys.lastIndexOf(wallet) &&
				keys.length === preBalances.length &&
				keys.length === postBalances.length,
		);
		const delta = postBalances[index] - preBalances[index];
		return `${delta > 0n ? "+" : ""}${decimal(delta, 9)} SOL`;
	} catch {
		return "Change unavailable";
	}
}

const limit = 3;
async function read(wallet: Address) {
	check((await rpc(true, "getGenesisHash")) === mainnet);
	const rows = z
		.array(item)
		.max(limit)
		.parse(
			await rpc(true, "getSignaturesForAddress", [
				wallet,
				{ ...options, limit },
			]),
		);
	check(new Set(rows.map((r) => r.signature)).size === rows.length);
	const changes = await Promise.all(rows.map((row) => change(wallet, row)));
	const details = rows
		.map(
			(row, i) =>
				`<article><div class="row"><strong>${changes[i]}</strong><span>${row.err === null ? "Finalized" : "Failed · Finalized"}</span></div><p>${row.blockTime === null ? "Time unavailable" : timestamp(row.blockTime)}</p><a href="https://explorer.solana.com/tx/${row.signature}" rel="noreferrer">View transaction ${row.signature.slice(0, 8)}…</a></article>`,
		)
		.join("");
	return `<p>Solana mainnet · Checked ${timestamp(Math.floor(Date.now() / 1000))}</p>${details || "<p>No finalized transactions found for this address.</p>"}`;
}

const cache = new Map<string, { expires: number; body: Promise<string> }>();
export async function historyPanel(wallet: string): Promise<string> {
	if (!wallet) return "";
	const header = "<section><h2>Recent wallet activity</h2>";
	if (!isAddress(wallet))
		return header + "<p>Check the treasury address in Settings.</p></section>";
	const now = Date.now();
	let record = cache.get(wallet);
	if (!record || record.expires <= now) {
		for (const [address, entry] of cache)
			if (entry.expires <= now) cache.delete(address);
		if (cache.size >= 100) cache.delete(cache.keys().next().value ?? "");
		record = {
			expires: now + 60000,
			body: read(wallet).catch(
				() => "<p>Wallet history unavailable. Refresh in a minute.</p>",
			),
		};
		cache.set(wallet, record);
	}
	return `${header}<p>Up to three transactions involving this address. SOL changes include fees and rent. Token movements may be missing. These entries never count towards the group goal.</p>${await record.body}</section>`;
}
