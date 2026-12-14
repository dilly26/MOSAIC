import assert from "node:assert/strict";
import { basename } from "node:path";

// Guard the working directory before the database module opens any files.
assert.match(basename(process.cwd()), /^mosaic-volume-\w{6}$/);
assert.equal(process.env.NODE_ENV, "development");
assert.equal(process.env.MOSAIC_PREVIEW, "1");
const step = process.argv[2];
if (step === "restore") process.chdir("restored");
const { db } = await import("../../src/server/db.ts");
const { act, workspace } = await import("../../src/server/groups.ts");
try {
	if (step === "seed") {
		const [{ id }] = (
			await db.query<{ id: string }>(
				"insert into users(name,password) values ('volume_test','') returning id",
			)
		).rows;
		await db.transaction(async (tx) => {
			const { gid } = await act(tx, id, {
				action: "create",
				name: "Test group",
				goal: "50",
				currency: "USD",
			});
			await act(tx, id, {
				action: "request",
				gid,
				note: "Test request",
				hours: "1",
				amount: "12.34",
			});
		});
	}
	const [{ uid, gid }] = (
		await db.query<{ uid: string; gid: string }>(
			"select uid,gid from members where role='Owner'",
		)
	).rows;
	const { g, members, events } = await db.transaction((tx) =>
		workspace(tx, uid, gid),
	);
	assert.equal(events.length, 2);
	assert.equal(events[0].amount, "1234");
	console.log(JSON.stringify({ g, members, events }));
	if (step !== "seed") {
		await db.transaction((tx) =>
			act(tx, uid, {
				action: "archive",
				gid,
				confirm: g.name,
			}),
		);
		const after = await db.transaction((tx) => workspace(tx, uid, gid));
		assert.ok(after.g.archived);
		assert.equal(after.events.length, 3);
	}
} finally {
	await db.close();
}
