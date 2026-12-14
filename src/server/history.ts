import { type Address, isAddress, isSignature } from "@solana/kit";
import { randomUUID } from "node:crypto";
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
		return postBalances[index] - preBalances[index];
	} catch {
		return null;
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
	return {
		id: randomUUID(),
		wallet,
		checked: Math.floor(Date.now() / 1000),
		rows: rows.map(({ signature, slot, err, blockTime }, i) => ({
			signature,
			slot,
			blockTime,
			status: err === null ? "Success" : "Failed",
			url: `https://explorer.solana.com/tx/${signature}`,
			delta: changes[i],
		})),
	};
}

type Snapshot = Awaited<ReturnType<typeof read>>;
const downloads = new Map<string, Snapshot>();
const lifetime = 15 * 60;

function remember(snapshot: Snapshot) {
	for (const [id, entry] of downloads)
		if (entry.checked + lifetime <= snapshot.checked) downloads.delete(id);
	if (!downloads.has(snapshot.id) && downloads.size >= 200)
		downloads.delete(downloads.keys().next().value ?? "");
	downloads.set(snapshot.id, snapshot);
}

export async function historyCsv(wallet: string, id: string | null) {
	const data = id ? downloads.get(id) : undefined;
	check(
		data &&
			data.wallet === wallet &&
			data.checked + lifetime > Date.now() / 1000,
		"Refresh Treasury to download the latest wallet activity.",
	);
	// Text is fixed or validated base58. Only generated numeric fields can start with a minus.
	const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
	return [
		[
			"Network",
			"Wallet",
			"Checked UTC",
			"Transaction UTC",
			"Slot",
			"Finality",
			"Status",
			"Net SOL including fees and rent",
			"Signature",
			"Explorer",
		],
		...data.rows.map((row) => [
			"Solana mainnet",
			wallet,
			timestamp(data.checked),
			row.blockTime === null ? "Unavailable" : timestamp(row.blockTime),
			String(row.slot),
			"Finalized",
			row.status,
			row.delta === null ? "Unavailable" : decimal(row.delta, 9),
			row.signature,
			row.url,
		]),
	]
		.map((row) => row.map(quote).join(","))
		.join("\r\n");
}

const signed = (delta: bigint) =>
	`${delta > 0n ? "+" : ""}${decimal(delta, 9)} SOL`;

function render(data: Snapshot, groupId: string) {
	const checked = `<p>Solana mainnet · Checked ${timestamp(data.checked)}</p>`;
	if (!data.rows.length)
		return `${checked}<p>No finalized transactions found for this address.</p>`;
	let net: bigint | null = 0n;
	for (const { delta } of data.rows) {
		if (delta === null) {
			net = null;
			break;
		}
		net += delta;
	}
	const details = data.rows
		.map(
			(row) =>
				`<article><div class="row"><strong>${row.delta === null ? "Change unavailable" : signed(row.delta)}</strong><span>${row.status} · Finalized</span></div><p>${row.blockTime === null ? "Time unavailable" : timestamp(row.blockTime)}</p><a href="${row.url}" rel="noreferrer">View transaction ${row.signature.slice(0, 8)}…</a></article>`,
		)
		.join("");
	if (groupId) remember(data);
	const link = groupId
		? `<a href="/g/${encodeURIComponent(groupId)}/wallet.csv?snapshot=${data.id}">Download wallet CSV</a>`
		: "";
	return `${checked}<div class="row"><strong>Net change · ${net === null ? "Unavailable" : signed(net)}</strong>${link}</div>${details}`;
}

const cache = new Map<
	string,
	{ expires: number; body: Promise<Snapshot | null> }
>();
export async function historyPanel(
	wallet: string,
	groupId = "",
): Promise<string> {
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
			body: read(wallet).catch(() => null),
		};
		cache.set(wallet, record);
	}
	const data = await record.body;
	return `${header}<p>Up to three recent transactions. Wallet activity doesn’t change your savings progress.</p>${data ? render(data, groupId) : "<p>Wallet history unavailable. Try again in a minute.</p>"}<details><summary>About these amounts</summary>Changes in SOL include network fees and account rent. Some token transfers may be missing.</details></section>`;
}
