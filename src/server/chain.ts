import {
	getBase58Decoder,
	getBase58Encoder,
	isAddress,
	isSignature,
} from "@solana/kit";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { check, decimal, type Entry } from "../lib/money.ts";
export const reference = () => getBase58Decoder().decode(randomBytes(32));
export const devnet = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
export const mainnet = "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d";
export const usdc = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const systemProgram = "11111111111111111111111111111111";
const maxU64 = 18446744073709551615n;
export function validRequest(e: Entry) {
	const d = e.details;
	return (
		e.kind === "SOL request" &&
		d.network === "devnet" &&
		d.mint === "native" &&
		d.decimals === "9" &&
		isAddress(d.recipient) &&
		isAddress(d.reference) &&
		new Set([d.recipient, d.reference, systemProgram]).size === 3 &&
		/^[1-9]\d{0,19}$/.test(e.amount) &&
		BigInt(e.amount) <= maxU64 &&
		Date.parse(d.expires) > e.created.getTime()
	);
}
export function uri(e: Entry) {
	check(validRequest(e), "Invalid SOL request.");
	return (
		"solana:" +
		e.details.recipient +
		"?amount=" +
		decimal(BigInt(e.amount), 9) +
		"&reference=" +
		e.details.reference +
		"&label=MOSAIC%20Devnet&message=Devnet%20test%20only"
	);
}
const endpoints = [
	process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com",
	process.env.MAINNET_RPC_URL || "https://api.mainnet-beta.solana.com",
];
for (const u of endpoints) check(new URL(u).protocol === "https:");
export async function rpc(
	main: boolean,
	method: string,
	params: unknown[] = [],
) {
	const res = await fetch(endpoints[Number(main)], {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
		signal: AbortSignal.timeout(7000),
		redirect: "error",
	});
	check(res.ok, "Network unavailable. Try again.");
	const data = z
		.object({
			id: z.literal(1),
			jsonrpc: z.literal("2.0"),
			error: z.never().optional(),
			result: z.unknown(),
		})
		.parse(
			JSON.parse(await res.text(), (_k, v, ctx?: { source: string }) =>
				typeof v === "number" && !Number.isSafeInteger(v) ? ctx?.source : v,
			),
		);
	check(data.result !== undefined, "Network unavailable. Try again.");
	return data.result;
}
export const amount = z
	.union([z.int().nonnegative(), z.string().regex(/^\d{1,20}$/)])
	.transform((v) => BigInt(v))
	.refine((n) => n <= maxU64);
const txSchema = z.object({
	blockTime: z.int().nullable(),
	meta: z.object({
		err: z.unknown(),
		preBalances: z.array(amount),
		postBalances: z.array(amount),
		innerInstructions: z.array(z.unknown()).nullable(),
		loadedAddresses: z
			.object({ writable: z.array(z.string()), readonly: z.array(z.string()) })
			.optional(),
	}),
	transaction: z.object({
		signatures: z.array(z.string()),
		message: z.object({
			header: z.object({
				numRequiredSignatures: z.int().positive(),
				numReadonlySignedAccounts: z.int().nonnegative(),
				numReadonlyUnsignedAccounts: z.int().nonnegative(),
			}),
			accountKeys: z.array(z.string()),
			instructions: z.array(
				z.object({
					accounts: z.array(z.int()),
					data: z.string(),
					programIdIndex: z.int(),
				}),
			),
		}),
	}),
});
export function verify(raw: unknown, genesis: unknown, e: Entry, sig: string) {
	if (genesis !== devnet || e.details.network !== "devnet")
		return "Wrong network";
	if (!validRequest(e)) return "Mismatched";
	if (raw === null) return "Pending";
	const parsed = txSchema.safeParse(raw);
	if (!parsed.success) return "Mismatched";
	const { blockTime, meta, transaction: t } = parsed.data;
	if (meta.err !== null) return "Failed";
	if (blockTime === null) return "Pending";
	if (
		blockTime * 1000 < Math.floor(e.created.getTime() / 1000) * 1000 ||
		blockTime * 1000 >= Date.parse(e.details.expires)
	)
		return "Expired";
	const m = t.message,
		k = m.accountKeys,
		ix = m.instructions.at(-1);
	const writableSigners =
		m.header.numRequiredSignatures - m.header.numReadonlySignedAccounts;
	const readonlyStart = k.length - m.header.numReadonlyUnsignedAccounts;
	if (
		!ix ||
		t.signatures[0] !== sig ||
		t.signatures.length !== m.header.numRequiredSignatures ||
		!t.signatures.every(isSignature) ||
		!k.every(isAddress) ||
		meta.preBalances.length !== k.length ||
		meta.postBalances.length !== k.length ||
		writableSigners < 1 ||
		readonlyStart <= m.header.numRequiredSignatures ||
		meta.innerInstructions?.length ||
		meta.loadedAddresses?.readonly.length ||
		meta.loadedAddresses?.writable.length ||
		new Set(k).size !== k.length ||
		m.instructions
			.slice(0, -1)
			.some(
				(i) =>
					k[i.programIdIndex] !== "ComputeBudget111111111111111111111111111111",
			) ||
		k[ix.programIdIndex] !== systemProgram ||
		ix.programIdIndex < readonlyStart ||
		!/^[1-9A-HJ-NP-Za-km-z]{12,17}$/.test(ix.data) ||
		ix.accounts.length !== 3
	)
		return "Mismatched";
	const [from, to, ref] = ix.accounts;
	const bytes = Buffer.from(getBase58Encoder().encode(ix.data));
	const n = BigInt(e.amount);
	return from >= 0 &&
		from < writableSigners &&
		to >= m.header.numRequiredSignatures &&
		to < readonlyStart &&
		ref >= readonlyStart &&
		k[to] === e.details.recipient &&
		k[ref] === e.details.reference &&
		to !== ref &&
		bytes.length === 12 &&
		bytes.readUInt32LE() === 2 &&
		bytes.readBigUInt64LE(4) === n &&
		meta.postBalances[to] - meta.preBalances[to] === n
		? "Payment confirmed"
		: "Mismatched";
}
async function remoteTransfer(e: Entry, sig: string) {
	check(isSignature(sig), "Enter the full transaction signature.");
	const genesis = await rpc(false, "getGenesisHash");
	const raw = await rpc(false, "getTransaction", [
		sig,
		{
			encoding: "json",
			commitment: "finalized",
			maxSupportedTransactionVersion: 0,
		},
	]);
	return { raw, verdict: verify(raw, genesis, e, sig) };
}
export async function verifyRemote(e: Entry, sig: string) {
	return (await remoteTransfer(e, sig)).verdict;
}
export async function transferEvidence(request: Entry, sig: string) {
	const { raw, verdict } = await remoteTransfer(request, sig);
	check(
		verdict === "Payment confirmed",
		"Solana could not confirm this transfer.",
	);
	const { blockTime, transaction } = txSchema.parse(raw);
	const message = transaction.message;
	const transfer = message.instructions.at(-1);
	check(blockTime && transfer);
	return {
		at: blockTime * 1000,
		sender: message.accountKeys[transfer.accounts[0]],
		recipient: message.accountKeys[transfer.accounts[1]],
	};
}
export async function latest() {
	check((await rpc(false, "getGenesisHash")) === devnet, "Wrong network");
	return z
		.object({
			value: z.object({ blockhash: z.string(), lastValidBlockHeight: amount }),
		})
		.parse(
			await rpc(false, "getLatestBlockhash", [{ commitment: "confirmed" }]),
		).value;
}
export async function holdings(wallet: string, main: boolean) {
	check(isAddress(wallet));
	check(
		(await rpc(main, "getGenesisHash")) === (main ? mainnet : devnet),
		"Wrong network",
	);
	const sol = z
		.object({ value: amount })
		.parse(
			await rpc(main, "getBalance", [wallet, { commitment: "finalized" }]),
		).value;
	let usd: bigint | undefined;
	if (main)
		try {
			const tokens = z
				.object({
					value: z.array(
						z.object({
							account: z.object({
								owner: z.literal("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
								data: z.object({
									parsed: z.object({
										info: z.object({
											owner: z.literal(wallet),
											mint: z.literal(usdc),
											tokenAmount: z.object({ decimals: z.literal(6), amount }),
										}),
									}),
								}),
							}),
						}),
					),
				})
				.parse(
					await rpc(true, "getTokenAccountsByOwner", [
						wallet,
						{ mint: usdc },
						{ encoding: "jsonParsed", commitment: "finalized" },
					]),
				);
			usd = tokens.value.reduce(
				(n, t) => n + t.account.data.parsed.info.tokenAmount.amount,
				0n,
			);
		} catch {
			/* Preserve the independently fetched native balance. */
		}
	return { sol, usd, at: new Date() };
}

export async function locatePayment(e: Entry, manual: string) {
	check(validRequest(e), "Invalid SOL request.");
	if (manual)
		return { signature: manual, verdict: await verifyRemote(e, manual) };
	check((await rpc(false, "getGenesisHash")) === devnet, "Wrong network");
	const rows = z
		.array(
			z.object({
				signature: z.string().refine(isSignature),
				confirmationStatus: z.literal("finalized"),
			}),
		)
		.max(3)
		.parse(
			await rpc(false, "getSignaturesForAddress", [
				e.details.reference,
				{ commitment: "finalized", limit: 3 },
			]),
		);
	let verdict = "Pending";
	for (const { signature } of rows) {
		const result = verify(
			await rpc(false, "getTransaction", [
				signature,
				{
					encoding: "json",
					commitment: "finalized",
					maxSupportedTransactionVersion: 0,
				},
			]),
			devnet,
			e,
			signature,
		);
		if (result === "Payment confirmed") return { signature, verdict: result };
		if (verdict === "Pending") verdict = result;
	}
	return { signature: "", verdict };
}
