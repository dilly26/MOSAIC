import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempDisposableSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("a clean restart and an offline restore preserve the same ledger", () => {
	using root = mkdtempDisposableSync(join(tmpdir(), "mosaic-volume-"));
	const key = randomBytes(32).toString("hex");
	const fixture = fileURLToPath(
		new URL("../support/volume.ts", import.meta.url),
	);
	const run = (step: "seed" | "restart" | "restore") =>
		execFileSync(process.execPath, [fixture, step], {
			cwd: root.path,
			env: {
				...process.env,
				MOSAIC_DATA_KEY: key,
				NODE_ENV: "development",
				MOSAIC_PREVIEW: "1",
			},
			encoding: "utf8",
			timeout: 60_000,
		});
	cpSync("migrations", join(root.path, "migrations"), { recursive: true });
	const data = join(root.path, "data-preview");
	const snapshot = join(root.path, "snapshot");
	const before = run("seed");
	assert.match(before, /"kind":"Request"/);
	cpSync(data, snapshot, { recursive: true });
	assert.equal(run("restart"), before);
	cpSync(snapshot, join(root.path, "restored", "data-preview"), {
		recursive: true,
	});
	cpSync("migrations", join(root.path, "restored", "migrations"), {
		recursive: true,
	});
	assert.equal(run("restore"), before);
});
