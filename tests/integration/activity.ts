import assert from "node:assert/strict";
import { test } from "node:test";
import type { Entry } from "../../src/lib/money.ts";
import type { Workspace } from "../../src/server/groups.ts";
import { activityPanel, filteredCsv } from "../../src/server/activity.ts";

function fixture(): Workspace {
	const meal: Entry = {
		id: "bill",
		actor: "a",
		amount: "1234",
		created: new Date("2026-01-02T23:59:59Z"),
		kind: "Expense",
		note: "=Meal <one>",
		parent: null,
		details: {
			a: "617",
			b: "617",
			date: "2025-12-31",
			category: "Food & drink",
			receipt: "yes",
		},
		signature: null,
	};
	return {
		g: {
			name: "Test",
			id: "group",
			role: "Owner",
			archived: false,
			currency: "USD",
			wallet: "",
			due: null,
			goal: "10",
		},
		members: [
			{ id: "a", name: "First", role: "Owner" },
			{ id: "b", name: "Second", role: "Member" },
		],
		events: [
			{
				...meal,
				created: new Date("2026-01-03T00:00:00Z"),
				kind: "Payment confirmed",
				amount: "1",
				id: "tx",
				signature: "testsignature",
				details: { network: "devnet" },
				note: "Test transfer",
			},
			meal,
		],
		balances: {},
		categories: {},
		contributions: {},
		payments: [],
		reversed: new Set(),
		expenses: 1234n,
		received: 0n,
		invites: [],
	};
}
test("Activity and download share inclusive UTC, participant and category filters", () => {
	const w = fixture();
	const filters = new URLSearchParams({
		person: "b",
		category: "Food & drink",
		from: "2026-01-02",
		to: "2026-01-02",
		q: "mEaL",
	});
	const html = activityPanel(w, filters);
	assert.match(html, /1 of 2 records/);
	assert.match(html, /Share for Second · USD 6.17/);
	assert.match(html, /View receipt/);
	assert.match(html, /Reverse entry/);
	assert.match(html, /category=Food\+%26\+drink/);
	assert.match(html, /&lt;one&gt;/);
	const csv = filteredCsv(w, filters);
	assert.equal(csv.split("\r\n").length, 2);
	assert.match(csv, /"'=Meal/);
	assert.doesNotMatch(csv, /testsignature/);
});
test("Devnet credits retain exact units and explorer links, and cannot be reversed", () => {
	const w = fixture();
	const filter = new URLSearchParams({ type: "Payment confirmed" });
	const html = activityPanel(w, filter);
	assert.match(html, /0.000000001 SOL · Devnet/);
	assert.match(html, /explorer.solana.com\/tx\/testsignature\?cluster=devnet/);
	assert.doesNotMatch(html, /Reverse entry/);
	assert.match(filteredCsv(w, filter), /0.000000001 SOL · Devnet/);
});
test("Invalid dates fail closed and hostile search text remains escaped", () => {
	const w = fixture();
	const invalid = new URLSearchParams({
		from: "2026-02-30",
		q: '"><img src=x>',
	});
	const html = activityPanel(w, invalid);
	assert.match(html, /Use valid dates/);
	assert.doesNotMatch(html, /<img|Download CSV/);
	assert.equal(filteredCsv(w, invalid).split("\r\n").length, 1);
	w.g.role = "Viewer";
	assert.doesNotMatch(activityPanel(w, new URLSearchParams()), /Reverse entry/);
	w.g.role = "Treasurer";
	w.reversed.add("bill");
	assert.doesNotMatch(activityPanel(w, new URLSearchParams()), /Reverse entry/);
});
