import { timingSafeEqual } from "node:crypto";
import { crc32 } from "node:zlib";
import { isSignature } from "@solana/kit";
import sharp from "sharp";
import { check, decimal, type Entry, recordKinds } from "../lib/money.ts";
import type { Workspace } from "./groups.ts";
import { receiptMac } from "./storage.ts";
import { transferEvidence } from "./chain.ts";

const pngMagic = Buffer.from("89504e470d0a1a0a", "hex");
const end = Buffer.from("0000000049454e44ae426082", "hex");
const chunkType = Buffer.from("moSA");
const size = 36 + 16 + 32;
const invalid =
	"File not verified. Choose the original MOSAIC PNG from this group.";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
function record(w: Workspace, id: string) {
	const e = w.events.find((row) => row.id === id);
	check(
		uuid.test(id) &&
			e &&
			recordKinds.includes(e.kind) &&
			!w.reversed.has(id) &&
			BigInt(e.amount) > 0n,
		invalid,
	);
	const chain = e.kind === "Payment confirmed";
	check(
		!chain ||
			(e.signature &&
				isSignature(e.signature) &&
				e.details.network === "devnet" &&
				e.details.mint === "native" &&
				e.details.decimals === "9"),
		invalid,
	);
	check(["USD", "EUR", "GBP", "INR"].includes(w.g.currency), invalid);
	return e;
}
function context(w: Workspace, e: Entry) {
	return JSON.stringify([
		"MOSAIC-1",
		w.g.id,
		w.g.currency,
		e.id,
		e.actor,
		e.kind,
		e.amount,
		e.created.toISOString(),
		e.parent,
		e.signature,
		e.note,
		Object.entries(e.details).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
	]);
}
export async function receiptEvidence(w: Workspace, e: Entry) {
	if (e.kind !== "Payment confirmed") return;
	const request = w.events.find(
		(r) => r.id === e.parent && r.kind === "SOL request",
	);
	check(
		request &&
			request.amount === e.amount &&
			request.details.recipient === e.details.recipient &&
			request.details.reference === e.details.reference &&
			e.signature,
		invalid,
	);
	return transferEvidence(request, e.signature);
}
export async function issueReceipt(w: Workspace, id: string) {
	const e = record(w, id);
	const evidence = await receiptEvidence(w, e);
	const issued = Date.now();
	const data = context(w, e);
	const seed = receiptMac("pattern", Buffer.from(data));
	const tiles = Array.from(
		seed,
		(n, i) =>
			`<rect x="${572 + (i % 8) * 19}" y="${40 + Math.floor(i / 8) * 19}" width="16" height="16" rx="3" fill="${["#006e62", "#71639d", "#152f36", "#a6d7cb"][n % 4]}"/>`,
	).join("");
	const chain = e.kind === "Payment confirmed";
	const amount = chain
		? decimal(BigInt(e.amount), 9) + " SOL"
		: w.g.currency + " " + decimal(BigInt(e.amount));
	const label = chain
		? "Test payment receipt"
		: e.kind === "Expense"
			? "Expense record"
			: e.kind === "Approved"
				? "Contribution record"
				: "Settlement record";
	const height = evidence ? 630 : 500;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="${height}">
	<rect width="768" height="${height}" fill="#f7faf8"/><rect width="768" height="10" fill="#006e62"/>${tiles}
	<g font-family="sans-serif" fill="#162f30"><text x="48" y="82" font-size="30" font-weight="bold">MOSAIC</text>
	<text x="48" y="153" font-size="25">${label}</text>
	<text x="48" y="219" font-size="42" font-weight="bold">${amount}</text>
	<text x="48" y="267" font-size="21">${chain ? "Solana devnet · Test funds only" : "Manual entry · Not proof of payment"}</text>
	<text x="48" y="315" font-size="20">Issued · ${new Date(issued).toISOString().slice(0, 19).replace("T", " ")} UTC</text>
	<path d="M48 344H720" stroke="#bccfc9"/>
	<text x="48" y="383" font-size="20">Record ID</text><text x="48" y="418" font-family="monospace" font-size="22">${id}</text>
	${
		evidence
			? `<text x="48" y="461" font-size="19">Solana · ${new Date(evidence.at).toISOString()}</text>
	<text x="48" y="503" font-size="18">Recipient</text><text x="48" y="532" font-size="20" font-family="monospace">${evidence.recipient}</text>`
			: ""
	}
	<text x="48" y="${height - 36}" font-size="17">Check this original file in MOSAIC · Activity</text></g></svg>`;
	const png = await sharp(Buffer.from(svg)).png().toBuffer();
	check(png.subarray(-12).equals(end));
	// Private PNG chunk. Authentication covers every original byte and the ledger record.
	const chunk = Buffer.alloc(size + 12);
	chunk.writeUInt32BE(size);
	chunkType.copy(chunk, 4);
	chunk.write(id, 8, 36, "ascii");
	chunk.writeBigUInt64BE(BigInt(issued), 44);
	chunk.writeBigUInt64BE(BigInt(evidence?.at ?? 0), 52);
	receiptMac(data, Buffer.concat([chunk.subarray(0, 60), png])).copy(chunk, 60);
	chunk.writeUInt32BE(crc32(chunk.subarray(4, -4)), size + 8);
	return Buffer.concat([png.subarray(0, -12), chunk, end]);
}

export function verifyReceipt(w: Workspace, bytes: Buffer) {
	check(
		bytes.length > size + 32 &&
			bytes.length <= 1000000 &&
			bytes.subarray(0, 8).equals(pngMagic) &&
			bytes.subarray(-12).equals(end),
		invalid,
	);
	const chunk = bytes.subarray(-(size + 24), -12);
	check(
		chunk.readUInt32BE() === size &&
			chunk.subarray(4, 8).equals(chunkType) &&
			chunk.readUInt32BE(size + 8) === crc32(chunk.subarray(4, -4)),
		invalid,
	);
	const id = chunk.subarray(8, 44).toString("latin1");
	const e = record(w, id);
	const image = Buffer.concat([bytes.subarray(0, -(size + 24)), end]);
	check(
		timingSafeEqual(
			receiptMac(context(w, e), Buffer.concat([chunk.subarray(0, 60), image])),
			chunk.subarray(60, -4),
		),
		invalid,
	);
	return {
		event: e,
		issued: Number(chunk.readBigUInt64BE(44)),
		blockTime: Number(chunk.readBigUInt64BE(52)),
	};
}
