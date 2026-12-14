import { test } from "node:test";
import assert from "node:assert/strict";
import { addressResolver } from "../../src/server/client-ip.ts";

test("only an explicitly trusted immediate peer can identify a proxy client", () => {
	const peer = "192.0.2.1";
	const a = "192.0.2.2";
	const b = "192.0.2.3";
	assert.equal(addressResolver()(peer, a), peer);
	const resolve = addressResolver(peer);
	assert.equal(resolve(a, b), a);
	assert.equal(resolve("::ffff:" + peer, a), a);
	assert.equal(resolve(peer, b), b);
	assert.equal(resolve(peer, "2001:0db8::1"), "2001:db8::1");
	for (const invalid of [undefined, [a, b], a + "," + b, "unknown", "::1%lo"]) {
		assert.throws(() => resolve(peer, invalid));
	}
	assert.throws(() => addressResolver("0.0.0.0/0"));
});
