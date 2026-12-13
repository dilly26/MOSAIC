import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { getBase58Decoder } from "@solana/kit";
import { devnet, mainnet, reference } from "../../src/server/chain.ts";
import { historyPanel } from "../../src/server/history.ts";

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
	const html = await historyPanel(reference());
	assert.match(html, /Failed · Finalized/);
	assert.match(html, /Change unavailable/);
	assert.match(html, /Time unavailable/);
});
test("invalid signatures never produce links and empty history stays separate from provider errors", async (t) => {
	let rows: unknown[] = [{ ...row, signature: '"><script>' }];
	fixture(t, (method) => (method === "getGenesisHash" ? mainnet : rows));
	assert.match(await historyPanel(reference()), /history unavailable/);
	rows = [];
	assert.match(await historyPanel(reference()), /No finalized/);
});
