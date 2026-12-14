import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { usdc, reference } from "../../src/server/chain.ts";
import { market, priceAtTransfer } from "../../src/server/market.ts";
import type { Workspace } from "../../src/server/groups.ts";
process.env.NODE_ENV = "test";
const { issueReceipt, verifyReceipt, receiptEvidence } = await import(
	"../../src/server/receipt.ts"
);
const { h, csv } = await import("../../src/server/ui.ts");
function sample(): Workspace {
	return {
		members: [],
		events: [
			{
				id: crypto.randomUUID(),
				kind: "Expense",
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
			id: crypto.randomUUID(),
			name: "test",
			due: null,
			goal: "10",
			wallet: "",
			archived: false,
			role: "Owner",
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
}
test("a signed manual record can be checked by another group member without crediting a payment", async () => {
	const w = sample();
	const [event] = w.events;
	const before = structuredClone(w);
	const start = Date.now();
	const png = await issueReceipt(w, event.id);
	assert.equal((await sharp(png).metadata()).format, "png");
	const reader = { ...w, g: { ...w.g, role: "Member" } };
	const checked = verifyReceipt(reader, Buffer.from(png));
	assert.equal(checked.event.id, event.id);
	assert.ok(checked.issued >= start && checked.issued <= Date.now());
	assert.equal(checked.blockTime, 0);
	assert.equal(await receiptEvidence(w, checked.event), undefined);
	assert.deepEqual(verifyReceipt(reader, png), checked);
	assert.deepEqual(w, before);
});
test("receipt checks reject edited, stripped, malformed and unrelated files", async () => {
	const w = sample();
	const png = await issueReceipt(w, w.events[0].id);
	const altered = Buffer.from(png);
	altered[Math.floor(png.length / 2)] ^= 1;
	const stripped = await sharp(png).png().toBuffer();
	for (const input of [
		altered,
		stripped,
		png.subarray(0, -1),
		Buffer.concat([png, Buffer.alloc(1)]),
		Buffer.from("<svg></svg>"),
		Buffer.from("not jpg"),
		Buffer.alloc(2000001),
	]) {
		assert.throws(() => verifyReceipt(w, input), /not verified/);
	}
	assert.throws(
		() => verifyReceipt({ ...w, g: { ...w.g, id: crypto.randomUUID() } }, png),
		/not verified/,
	);
	assert.throws(() => verifyReceipt({ ...w, events: [] }, png), /not verified/);
});
test("receipts bind amount, currency, actor and details and stop validating after reversal", async () => {
	const w = sample();
	const [event] = w.events;
	const png = await issueReceipt(w, event.id);
	for (const edit of [
		{ amount: "101" },
		{ actor: "y" },
		{ details: { category: "Changed" } },
		{ kind: "Approved" },
		{ note: "Other" },
	]) {
		assert.throws(
			() => verifyReceipt({ ...w, events: [{ ...event, ...edit }] }, png),
			/not verified/,
		);
	}
	assert.throws(
		() => verifyReceipt({ ...w, g: { ...w.g, currency: "EUR" } }, png),
		/not verified/,
	);
	for (const kind of [
		"Reported",
		"Pending",
		"Rejected",
		"SOL request",
		"Payment confirmed",
	]) {
		await assert.rejects(
			issueReceipt({ ...w, events: [{ ...event, kind }] }, event.id),
			/not verified/,
		);
	}
	w.reversed.add(event.id);
	assert.throws(() => verifyReceipt(w, png), /not verified/);
	await assert.rejects(issueReceipt(w, event.id), /not verified/);
});
test("encoded output and spreadsheet formula escaping", () => {
	assert.equal(h('<img src="a">'), "&lt;img src=&quot;a&quot;&gt;");
	const w = sample();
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
							? {
									prices: [
										[100, 2],
										[200, 3],
									],
								}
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
	assert.equal(await priceAtTransfer(99), undefined);
	assert.deepEqual(await priceAtTransfer(199), {
		at: 100,
		usd: 200000000n,
		retrieved: m.series?.at,
	});
	assert.equal((await priceAtTransfer(200))?.usd, 300000000n);
	assert.equal((await priceAtTransfer(3600200))?.at, 200);
	assert.equal(await priceAtTransfer(3600201), undefined);
	assert.equal(m.liquidity?.value.data.length, 1);
	assert.equal((await market()).current?.at, m.current?.at);
	assert.equal(stub.mock.callCount(), 3);
	delete process.env.COINGECKO_API_KEY;
});
