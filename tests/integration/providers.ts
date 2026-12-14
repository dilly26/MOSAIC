import { unsigned } from "../../src/server/send.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { getBase58Decoder } from "@solana/kit";
import {
	devnet,
	reference,
	verify,
	uri,
	locatePayment,
	transferEvidence,
} from "../../src/server/chain.ts";
import {
	market,
	prices,
	valuation,
	freshness,
} from "../../src/server/market.ts";
import type { Entry } from "../../src/lib/money.ts";
import type { Workspace } from "../../src/server/groups.ts";
process.env.NODE_ENV = "test";
const { issueReceipt, verifyReceipt, receiptEvidence } = await import(
	"../../src/server/receipt.ts"
);
test("devnet raw transfer contract including mismatch and finality", async (t) => {
	const sig = getBase58Decoder().decode(new Uint8Array(64).fill(7));
	const data = Buffer.alloc(12);
	data.writeUInt32LE(2);
	data.writeBigUInt64LE(17n, 4);
	const e: Entry = {
		id: "1",
		kind: "SOL request",
		actor: "a",
		amount: "17",
		created: new Date(1000),
		note: "",
		parent: null,
		signature: null,
		details: {
			recipient: reference(),
			reference: reference(),
			network: "devnet",
			mint: "native",
			decimals: "9",
			expires: new Date(3000).toISOString(),
		},
	};
	const raw = {
		blockTime: 2,
		meta: {
			err: null,
			preBalances: [100, 10, 0, 0],
			postBalances: [80, 27, 0, 0],
			innerInstructions: [],
		},
		transaction: {
			signatures: [sig],
			message: {
				accountKeys: [
					reference(),
					e.details.recipient,
					e.details.reference,
					"11111111111111111111111111111111",
				],
				header: {
					numRequiredSignatures: 1,
					numReadonlySignedAccounts: 0,
					numReadonlyUnsignedAccounts: 2,
				},
				instructions: [
					{
						programIdIndex: 3,
						data: getBase58Decoder().decode(data),
						accounts: [0, 1, 2],
					},
				],
			},
		},
	};
	const badDetails: Record<string, string>[] = [
		{ expires: "invalid" },
		{ mint: reference() },
		{ decimals: "6" },
		{ reference: e.details.recipient },
	];
	for (const bad of badDetails) {
		const invalid = {
			...e,
			details: {
				...e.details,
				expires: new Date(Date.now() + 10000).toISOString(),
				...bad,
			},
		};
		assert.throws(() => uri(invalid));
		assert.throws(() => unsigned(invalid, reference(), reference(), 1n));
		assert.equal(verify(raw, devnet, invalid, sig), "Mismatched");
	}
	const broken = structuredClone(raw);
	broken.transaction.message.header.numReadonlySignedAccounts = 2;
	assert.equal(verify(broken, devnet, e, sig), "Mismatched");
	assert.equal(
		verify(
			{ ...raw, meta: { ...raw.meta, preBalances: [100, 10] } },
			devnet,
			e,
			sig,
		),
		"Mismatched",
	);
	let found = false;
	t.mock.method(
		globalThis,
		"fetch",
		async (_url: string, options: { body: string }) => {
			const { method, params } = JSON.parse(options.body);
			if (method === "getSignaturesForAddress")
				assert.equal(params[0], e.details.reference);
			if (method === "getTransaction") {
				assert.equal(params[0], sig);
				assert.equal(params[1].commitment, "finalized");
			}
			const result =
				method === "getGenesisHash"
					? devnet
					: method === "getSignaturesForAddress"
						? found
							? [{ signature: sig, confirmationStatus: "finalized" }]
							: []
						: raw;
			return Response.json({ jsonrpc: "2.0", id: 1, result });
		},
	);
	assert.equal((await locatePayment(e, "")).verdict, "Pending");
	found = true;
	assert.deepEqual(await locatePayment(e, ""), {
		signature: sig,
		verdict: "Payment confirmed",
	});
	const evidence = {
		at: 2000,
		sender: raw.transaction.message.accountKeys[0],
		recipient: e.details.recipient,
	};
	assert.deepEqual(await transferEvidence(e, sig), evidence);
	const confirmed: Entry = {
		...e,
		kind: "Payment confirmed",
		id: crypto.randomUUID(),
		parent: e.id,
		signature: sig,
		created: new Date(4000),
	};
	const w: Workspace = {
		g: {
			id: crypto.randomUUID(),
			name: "Test",
			role: "Owner",
			wallet: "",
			archived: false,
			goal: null,
			currency: "USD",
			due: null,
		},
		members: [],
		events: [confirmed, e],
		invites: [],
		received: 0n,
		expenses: 0n,
		balances: {},
		categories: {},
		contributions: {},
		payments: [],
		reversed: new Set(),
	};
	const png = await issueReceipt(w, confirmed.id);
	const checked = verifyReceipt(w, png);
	assert.equal(checked.blockTime, evidence.at);
	assert.ok(checked.issued > checked.blockTime);
	assert.deepEqual(await receiptEvidence(w, checked.event), evidence);
	for (const invalid of [
		{ parent: null },
		{ amount: "18" },
		{ details: { ...confirmed.details, recipient: reference() } },
		{ details: { ...confirmed.details, reference: reference() } },
	]) {
		await assert.rejects(receiptEvidence(w, { ...confirmed, ...invalid }));
	}
	raw.blockTime = 3;
	await assert.rejects(receiptEvidence(w, confirmed));
	await assert.rejects(issueReceipt(w, confirmed.id));
	raw.blockTime = 2;
	assert.equal(
		(await locatePayment({ ...e, amount: "18" }, "")).verdict,
		"Mismatched",
	);
	const wire = unsigned(
		{
			...e,
			details: {
				...e.details,
				expires: new Date(Date.now() + 60000).toISOString(),
			},
		},
		reference(),
		reference(),
		1n,
	);
	assert.equal(wire[0], 1);
	assert.equal(wire.readBigUInt64LE(wire.length - 8), 17n);
	assert.throws(() => unsigned(e, reference(), reference(), 1n));
	assert.match(uri(e), /amount=0.000000017&reference=/);
	assert.equal(
		verify(raw, "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG", e, sig),
		"Payment confirmed",
	);
	assert.equal(verify(null, devnet, e, sig), "Pending");
	assert.equal(verify(raw, devnet.slice(0, 32), e, sig), "Wrong network");
	assert.equal(verify({ ...raw, blockTime: 3 }, devnet, e, sig), "Expired");
	assert.equal(
		verify({ ...raw, meta: { ...raw.meta, err: {} } }, devnet, e, sig),
		"Failed",
	);
	for (const k of ["recipient", "reference", "mint", "decimals"])
		assert.equal(
			verify(
				raw,
				devnet,
				{ ...e, details: { ...e.details, [k]: reference() } },
				sig,
			),
			"Mismatched",
		);
	assert.equal(verify(raw, devnet, { ...e, amount: "18" }, sig), "Mismatched");
});
test("market partial, malformed, stale and valuation", () => {
	assert.equal(prices.parse({}).solana, undefined);
	assert.throws(() => prices.parse({ solana: { usd: null } }));
	assert.equal(freshness(1, 500000), "Stale");
	assert.equal(valuation(1000000000n, 9, 123456789n), 123n);
});
test("market transport rejects failures and deduplicates", async (t) => {
	process.env.COINGECKO_API_KEY = crypto.randomUUID();
	let status = 401;
	const stub = t.mock.method(
		globalThis,
		"fetch",
		async () => new Response("{}", { status }),
	);
	for (status of [401, 403, 500, 429]) {
		const [a, b] = await Promise.all([market(), market()]);
		assert.equal(a.current, undefined);
		assert.equal(b.series, undefined);
	}
	assert.equal(stub.mock.callCount(), 12);
	delete process.env.COINGECKO_API_KEY;
});

test("treasury estimate withholds complete coverage for missing balances or stale prices", async () => {
	const { treasuryEstimate } = await import("../../src/server/market.ts");
	const updated = 1760000000;
	const now = updated * 1000;
	const marks = {
		solana: { usd: 12500000000n, last_updated_at: updated },
		"usd-coin": { usd: 100000000n, last_updated_at: updated },
	};
	const balances = { sol: 1000000000n, usd: 2000000n };
	const complete = treasuryEstimate(balances, marks, now);
	assert.equal(complete.complete, true);
	assert.equal(complete.subtotal, 12700n);
	assert.equal(
		treasuryEstimate({ sol: balances.sol }, marks, now).complete,
		false,
	);
	assert.equal(treasuryEstimate(balances, marks, now + 301000).complete, false);
	assert.equal(
		treasuryEstimate({ sol: 0n, usd: 0n }, undefined, now).complete,
		true,
	);
});
