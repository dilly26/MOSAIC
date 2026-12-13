import { test } from "node:test";
import assert from "node:assert/strict";
import { receipt } from "../../src/server/receipt.ts";
import { h, csv } from "../../src/server/ui.ts";
import { usdc, reference } from "../../src/server/chain.ts";
import { market } from "../../src/server/market.ts";
import type { Workspace } from "../../src/server/groups.ts";
test("invalid receipts fail closed", async () => {
	for (const input of ["<svg></svg>", "not jpg", new Uint8Array(2000001)])
		await assert.rejects(
			receipt(new File([input], "test.jpg", { type: "image/jpeg" })),
		);
});
test("encoded output and spreadsheet formula escaping", () => {
	assert.equal(h('<img src="a">'), "&lt;img src=&quot;a&quot;&gt;");
	const w: Workspace = {
		members: [],
		events: [
			{
				id: "1",
				kind: "Reported",
				note: "=2+2",
				amount: "100",
				actor: "x",
				details: {},
				created: new Date(),
				parent: null,
				signature: null,
			},
		],
		g: {
			currency: "USD",
			id: "a",
			name: "test",
			due: null,
			goal: "10",
			wallet: "",
			archived: false,
			role: "Viewer",
		},
		invites: [],
		received: 0n,
		expenses: 0n,
		contributions: {},
		categories: {},
		balances: {},
		payments: [],
		reversed: new Set(),
	};
	assert.match(csv(w), /"'=2\+2"/);
});
test("market success cache and provenance using contract fixtures", async (t) => {
	process.env.COINGECKO_API_KEY = crypto.randomUUID();
	const pool = reference();
	const stub = t.mock.method(
		globalThis,
		"fetch",
		async (url: string) =>
			new Response(
				JSON.stringify(
					url.includes("simple/price")
						? { solana: { usd: 2, last_updated_at: 123 } }
						: url.includes("market_chart")
							? { prices: [[100, 2]] }
							: {
									data: [
										{
											id: "solana_" + pool,
											relationships: {
												base_token: {
													data: { id: "solana_" + usdc, type: "token" },
												},
												quote_token: {
													data: { id: "solana_" + reference(), type: "token" },
												},
											},
											attributes: {
												address: pool,
												name: "test",
												reserve_in_usd: "3.05",
											},
										},
									],
								},
				),
			),
	);
	const m = await market();
	assert.equal(m.current?.value.solana?.last_updated_at, 123);
	assert.equal(m.series?.value.prices[0][1], 200000000n);
	assert.equal(m.liquidity?.value.data.length, 1);
	assert.equal((await market()).current?.at, m.current?.at);
	assert.equal(stub.mock.callCount(), 3);
	delete process.env.COINGECKO_API_KEY;
});
