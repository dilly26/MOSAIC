import assert from "node:assert/strict";
import { test } from "node:test";
import type { Entry } from "../../src/lib/money.ts";
import { dailyPrices, group, priceMovement } from "../../src/server/ui.ts";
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
			{ id: "a", suspended: false, name: "First", role: "Owner" },
			{ id: "b", suspended: false, name: "Second", role: "Member" },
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
test("Overview keeps fractional goal progress and leaves corrections to Activity", async () => {
	const w = fixture();
	w.g.goal = "120000";
	w.received = 45000n;
	const html = await group(w, "a", "Overview");
	assert.match(html, /37\.5% of USD 1200\.00/);
	assert.doesNotMatch(html, /Correct this entry|Reverse entry/);
	assert.equal(html.match(/\/group\/Treasury/g)?.length, 1);
});
test("One active reviewer cannot approve their own reports", async () => {
	const w = fixture();
	const request = {
		...w.events[1],
		kind: "Request",
		id: "request",
		details: { expires: "2099-01-01T00:00:00Z" },
	};
	w.events = [
		{
			...request,
			kind: "Reported",
			id: "reported",
			parent: request.id,
			details: { method: "Bank" },
		},
		request,
		{ ...request, id: "second" },
	];
	const screen = await group(w, "a", "Contributions");
	assert.equal(screen.match(/Choose a treasurer/g)?.length, 1);
	assert.doesNotMatch(screen, />Approve</);
	w.members[1].role = "Treasurer";
	assert.doesNotMatch(
		await group(w, "a", "Contributions"),
		/Choose a treasurer/,
	);
	w.g.role = "Treasurer";
	assert.match(await group(w, "b", "Contributions"), />Approve</);
	w.g.role = "Member";
	assert.match(await group(w, "b", "Contributions"), /Ask the owner/);
});
test("SOL movement uses provider observations and shows the actual time window", () => {
	assert.equal(priceMovement([[1000, 100n]]), "");
	assert.match(
		priceMovement([
			[1000, 3n],
			[2000, 4n],
		]),
		/Up 33.33%.*00:00:01 UTC.*00:00:02 UTC/,
	);
	assert.match(
		priceMovement([
			[1000, 200000n],
			[2000, 199999n],
		]),
		/Down less than 0.01%/,
	);
	assert.match(
		priceMovement([
			[1000, 5n],
			[2000, 5n],
		]),
		/Unchanged/,
	);
});
test("Daily prices use the final observation per UTC day even with missing hours", () => {
	const data: [number, bigint][] = [
		[5000, 1n],
		[80000000, 2n],
		[87000000, 3n],
		[260000000, 4n],
	];
	assert.deepEqual(dailyPrices(data), data.slice(1));
});
test("Expense summaries show amounts and only actionable payment sections", async () => {
	const w = fixture();
	w.categories = { Food: 1234n };
	const html = await group(w, "a", "Expenses");
	assert.match(html, /Total expenses<\/h2><strong>USD 12.34/);
	assert.match(html, /Activity\?type=Expense/);
	assert.doesNotMatch(html, /settled|Pending payments|Record as paid/i);
	w.balances = { a: 0n, b: 617n, c: -617n };
	w.payments = [{ from: "c", to: "b", amount: 617n }];
	const other = await group(w, "a", "Expenses");
	assert.match(other, /Pending payments/);
	assert.doesNotMatch(other, /settled|Your balance/i);
	w.events = [];
	w.payments = [];
	w.categories = {};
	w.expenses = 0n;
	assert.doesNotMatch(
		await group(w, "a", "Overview"),
		/No entries|No activity|Recent activity/,
	);
	assert.doesNotMatch(await group(w, "a", "Contributions"), /No requests yet/);
	assert.doesNotMatch(
		await group(w, "a", "Expenses"),
		/View expenses|By category/,
	);
});
test("Owners can suspend access without losing a member's prior balance", async () => {
	const w = fixture();
	w.balances = { a: 617n, b: -617n };
	w.payments = [{ from: "b", to: "a", amount: 617n }];
	assert.match(await group(w, "a", "Settings"), /Suspend access/);
	w.members[1].suspended = true;
	const settings = await group(w, "a", "Settings");
	assert.match(settings, /Second · Member · Suspended/);
	assert.match(settings, /Restore access/);
	assert.doesNotMatch(settings, /Update role|Suspend access/);
	const expenses = await group(w, "a", "Expenses");
	assert.match(expenses, /1 member · USD/);
	assert.match(expenses, /Payment 1 · USD 6.17/);
	assert.match(expenses, /Your balance<\/span><strong>\+USD 6.17/);
	assert.doesNotMatch(expenses, /\bpays\b|\breceives\b|to pay|to receive/i);
	assert.match(
		await group(w, "b", "Expenses"),
		/Your balance<\/span><strong>−USD 6.17/,
	);
	assert.doesNotMatch(expenses, /name="useb"/);
	assert.match(expenses, /name="usea"/);
	w.g.role = "Treasurer";
	assert.doesNotMatch(
		await group(w, "a", "Settings"),
		/Restore access|Suspend access/,
	);
});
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
	assert.match(html, /Original attachment \(unverified\)/);
	assert.match(html, /<code>bill<\/code>/);
	assert.match(html, /\/g\/group\/record\/bill/);
	assert.match(html, /Download record/);
	assert.match(html, /Reverse entry/);
	assert.doesNotMatch(html, /&quot;id&quot;|&quot;receipt&quot;/);
	assert.match(filteredCsv(w, filters), /""receipt"":""yes""/);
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
	assert.match(html, /Download receipt/);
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
	assert.doesNotMatch(
		activityPanel(w, new URLSearchParams()),
		/Reverse entry|\/record\/bill/,
	);
});

test("Viewer sees transaction history without member actions, exports or administrative entries", async () => {
	const w = fixture();
	w.g.role = "Viewer";
	w.events.push({
		...w.events[1],
		kind: "Role changed",
		id: "private",
		note: "private note",
	});
	for (const tab of [
		"Overview",
		"Settings",
		"Activity",
		"Expenses",
		"Treasury",
		"Contributions",
	]) {
		const html = await group(w, "b", tab);
		assert.match(html, /Transactions/);
		assert.match(html, /Test transfer/);
		assert.match(html, /Meal &lt;one&gt;/);
		assert.doesNotMatch(
			html,
			/private note|Role changed|Download|Print report|Original attachment|Reverse entry|Create request|Add an expense|Create invitation|data-pay|<nav>/,
		);
	}
});
