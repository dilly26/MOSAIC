import { test } from "node:test";
import assert from "node:assert/strict";
import {
	decimal,
	units,
	split,
	summary,
	type Entry,
} from "../../src/lib/money.ts";
test("decimal and lamport precision", () => {
	assert.equal(units("0.000000001", 9), 1n);
	assert.equal(decimal(-102n), "-1.02");
	for (const v of ["1.001", "-1", "0", "1e2", "NaN"])
		assert.throws(() => units(v));
});
test("conservation, stable ties, custom and percentage splits", () => {
	assert.deepEqual(split(101n, "equal", { b: "", a: "" }), {
		a: "51",
		b: "50",
	});
	assert.deepEqual(split(101n, "fixed", { a: "0.50", b: "0.51" }), {
		a: "50",
		b: "51",
	});
	assert.throws(() => split(10n, "fixed", { a: "1" }));
	for (let i = 1n; i < 500n; i++) {
		const r = split(i, "percent", { a: "12.5", b: "87.5" });
		assert.equal(BigInt(r.a) + BigInt(r.b), i);
	}
});
test("pending, verified SOL and reversed entries stay out of fiat", () => {
	const event: Entry = {
		kind: "Expense",
		amount: "100",
		id: "1",
		note: "",
		actor: "a",
		details: { a: "50", b: "50", category: "Food" },
		created: new Date(),
		parent: null,
		signature: null,
	};
	const all = [
		event,
		{ ...event, id: "2", kind: "Reported" },
		{ ...event, id: "3", kind: "Payment confirmed" },
	];
	const w = summary(all, ["a", "b"]);
	assert.equal(w.received, 0n);
	assert.deepEqual(w.payments, [{ from: "b", to: "a", amount: 50n }]);
	assert.equal(
		summary([...all, { ...event, kind: "Reversal", parent: "1" }], ["a", "b"])
			.expenses,
		0n,
	);
});
