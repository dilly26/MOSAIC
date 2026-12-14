import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { getBase58Decoder } from "@solana/kit";
import { devnet, mainnet, reference } from "../../src/server/chain.ts";
import { historyCsv, historyPanel } from "../../src/server/history.ts";

function fixture(t: TestContext, lookup: (method: string) => unknown) {
	return t.mock.method(
		globalThis,
		"fetch",
		async (_url: string, init: RequestInit) => {
			const { method, params } = JSON.parse(String(init.body));
			if (
				method === "getTransaction" &&
				params[1].maxSupportedTransactionVersion !== 1
			)
				return Response.json({
					jsonrpc: "2.0",
					id: 1,
					error: { code: -32015 },
				});
			return new Response(
				JSON.stringify({ id: 1, jsonrpc: "2.0", result: lookup(method) }),
			);
		},
	);
}
const signature = getBase58Decoder().decode(new Uint8Array(64).fill(4));
const row = {
	signature,
	slot: 12,
	confirmationStatus: "finalized",
	blockTime: 1700000000,
	err: null,
};
test("mainnet history uses exact lamports at the wallet index and shares simultaneous reads", async (t) => {
	const wallet = reference();
	const stub = fixture(t, (method) =>
		method === "getGenesisHash"
			? mainnet
			: method === "getSignaturesForAddress"
				? [row]
				: {
						slot: 12,
						transaction: {
							signatures: [signature],
							message: {
								accountKeys: [{ pubkey: reference() }, { pubkey: wallet }],
							},
						},
						meta: {
							err: null,
							preBalances: [1, "9007199254740993"],
							postBalances: [0, "9007199254740994"],
						},
					},
	);
	const [a, b] = await Promise.all([
		historyPanel(wallet),
		historyPanel(wallet),
	]);
	assert.equal(a, b);
	assert.equal(stub.mock.callCount(), 3);
	assert.ok(a.includes("+0.000000001 SOL"));
	assert.ok(a.includes("2023-11-14 22:13:20 UTC"));
	assert.ok(a.includes("https://explorer.solana.com/tx/" + signature));
});
test("no wallet, invalid wallet and wrong network fail closed", async (t) => {
	const stub = fixture(t, () => devnet);
	assert.equal(await historyPanel(""), "");
	assert.doesNotMatch(await historyPanel("<script>"), /<script>/);
	assert.equal(stub.mock.callCount(), 0);
	assert.match(await historyPanel(reference()), /history unavailable/);
	assert.equal(stub.mock.callCount(), 1);
});
test("partial history preserves failed status without inventing an amount or time", async (t) => {
	fixture(t, (method) =>
		method === "getGenesisHash"
			? mainnet
			: method === "getSignaturesForAddress"
				? [{ ...row, blockTime: null, err: { failure: 1 } }]
				: null,
	);
	const wallet = reference();
	const html = await historyPanel(wallet, "group");
	assert.match(html, /Failed · Finalized/);
	assert.match(html, /Change unavailable/);
	assert.match(html, /Time unavailable/);
	assert.match(html, /Net change · Unavailable/);
	const csv = await historyCsv(
		wallet,
		html.match(/snapshot=([a-f0-9-]+)/)?.[1] ?? null,
	);
	assert.match(csv, /"Unavailable","12","Finalized","Failed","Unavailable"/);
});
test("invalid signatures never produce links and empty history stays separate from provider errors", async (t) => {
	let rows: unknown[] = [{ ...row, signature: '"><script>' }];
	fixture(t, (method) => (method === "getGenesisHash" ? mainnet : rows));
	assert.match(await historyPanel(reference()), /history unavailable/);
	rows = [];
	const empty = await historyPanel(reference(), "group");
	assert.match(empty, /No finalized/);
	assert.doesNotMatch(empty, /Download wallet CSV|Net change/);
});

test("Wallet export preserves displayed net SOL, failed transaction costs and snapshot boundaries", async (t) => {
	const wallet = reference();
	const other = getBase58Decoder().decode(new Uint8Array(64).fill(7));
	const failure = { instruction: 1 };
	let request = 0;
	const stub = fixture(t, (method) => {
		if (method === "getGenesisHash") return mainnet;
		if (method === "getSignaturesForAddress")
			return [row, { ...row, signature: other, err: failure }];
		const failed = request++ === 1;
		return {
			slot: 12,
			transaction: {
				signatures: [failed ? other : signature],
				message: { accountKeys: [{ pubkey: wallet }] },
			},
			meta: {
				err: failed ? failure : null,
				preBalances: ["9007199254740993"],
				postBalances: [failed ? "9007199254740990" : "9007199254740995"],
			},
		};
	});
	const html = await historyPanel(wallet, "group");
	assert.match(html, /Net change · -0\.000000001 SOL/);
	const id =
		html.match(/\/g\/group\/wallet\.csv\?snapshot=([a-f0-9-]+)/)?.[1] ?? null;
	assert.ok(id);
	const csv = await historyCsv(wallet, id);
	assert.equal(csv.split("\r\n").length, 3);
	assert.ok(csv.includes(`"Solana mainnet","${wallet}"`));
	assert.ok(
		csv.includes(
			`"Finalized","Success","0.000000002","${signature}","https://explorer.solana.com/tx/${signature}"`,
		),
	);
	assert.ok(csv.includes(`"Finalized","Failed","-0.000000003","${other}"`));
	await assert.rejects(historyCsv(reference(), id), /Refresh Treasury/);
	await assert.rejects(historyCsv(wallet, null), /Refresh Treasury/);
	const now = Date.now();
	t.mock.method(Date, "now", () => now + 16 * 60_000);
	await assert.rejects(historyCsv(wallet, id), /Refresh Treasury/);
	assert.equal(stub.mock.callCount(), 4);
});
