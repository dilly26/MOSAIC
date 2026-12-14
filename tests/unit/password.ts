import { test } from "node:test";
import assert from "node:assert/strict";
import { validNewPassword } from "../../src/lib/password.ts";

test("new passwords require both cases, punctuation or symbols, and valid length", () => {
	for (const invalid of [
		"Aa!short",
		"onlylowercase!",
		"ONLYUPPERCASE!",
		"LettersOnly123",
		"Space Alone  ",
		"Aa!" + "x".repeat(126),
	]) {
		assert.equal(validNewPassword(invalid), false);
	}
	for (const valid of [
		"Aa!" + "x".repeat(9),
		"Aa_" + "x".repeat(125),
		"École&famille",
	]) {
		assert.equal(validNewPassword(valid), true);
	}
});
