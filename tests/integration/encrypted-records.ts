import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempDisposableSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("record encryption binds each value to its record and detects tampering", async () => {
	process.env.NODE_ENV = "test";
	const { open, seal } = await import("../../src/server/storage.ts");
	const input = randomBytes(70);
	const data = seal(input, "receipt:one");
	assert.deepEqual(open(data, "receipt:one"), input);
	assert.notDeepEqual(seal(input, "receipt:one"), data);
	assert.throws(() => open(data, "receipt:two"));
	data[32] ^= 1;
	assert.throws(() => open(data, "receipt:one"));
});

test("offline archive round trip authenticates before writing files", () => {
	using root = mkdtempDisposableSync(join(tmpdir(), "mosaic-archive-"));
	const key = randomBytes(32).toString("hex");
	const run = (op: string, source: string, target: string, secret = key) =>
		spawnSync(
			process.execPath,
			[
				"scripts/backup.mjs",
				op,
				join(root.path, source),
				join(root.path, target),
			],
			{ env: { ...process.env, MOSAIC_BACKUP_KEY: secret } },
		).status;
	mkdirSync(join(root.path, "volume", "global"), { recursive: true });
	const bytes = randomBytes(1024);
	writeFileSync(join(root.path, "volume", "PG_VERSION"), "17");
	writeFileSync(join(root.path, "volume", "global", "pg_control"), bytes);
	assert.equal(run("backup", "volume", "snapshot.enc"), 0);
	const archive = readFileSync(join(root.path, "snapshot.enc"));
	assert.equal(archive.includes(bytes), false);
	assert.equal(run("restore", "snapshot.enc", "copy"), 0);
	assert.deepEqual(
		readFileSync(join(root.path, "copy", "global", "pg_control")),
		bytes,
	);
	assert.equal(
		run("restore", "snapshot.enc", "wrong", randomBytes(32).toString("hex")),
		1,
	);
	assert.equal(existsSync(join(root.path, "wrong")), false);
	archive[31] ^= 1;
	writeFileSync(join(root.path, "broken.enc"), archive);
	assert.equal(run("restore", "broken.enc", "unsafe"), 1);
	assert.equal(existsSync(join(root.path, "unsafe")), false);
});
