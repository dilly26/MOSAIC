import { test } from "node:test";
import assert from "node:assert/strict";
import { previewShares } from "../../src/client/split-preview.ts";

test("expense preview follows ledger tie order and preserves currency", () => {
	assert.deepEqual(
		previewShares("10.01", "equal", { b: "", a: "" }, "INR").shares,
		{ a: "INR 5.01", b: "INR 5.00" },
	);
	assert.deepEqual(
		previewShares("0.01", "percent", { b: "75", a: "25" }, "GBP").shares,
		{ a: "GBP 0.00", b: "GBP 0.01" },
	);
	assert.deepEqual(
		previewShares("15", "fixed", { a: "12", b: "3" }, "EUR").shares,
		{ a: "EUR 12.00", b: "EUR 3.00" },
	);
});

test("expense preview suppresses allocations until the split is valid", () => {
	for (const result of [
		previewShares("", "equal", { a: "" }, "USD"),
		previewShares("1.005", "equal", { a: "" }, "USD"),
		previewShares("1", "fixed", { a: "" }, "USD"),
		previewShares("1", "fixed", { a: "0.99" }, "USD"),
		previewShares("1", "percent", { a: "90" }, "USD"),
		previewShares("1", "equal", {}, "USD"),
	]) {
		assert.equal(result.shares, undefined);
		assert.ok(result.message);
	}
});
