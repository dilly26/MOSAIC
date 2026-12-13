import { test } from "node:test";
import assert from "node:assert/strict";
process.env.NODE_ENV = "test";
const { db } = await import("../../src/server/db.ts");
const { act, workspace } = await import("../../src/server/groups.ts");
test("empty migration, isolation, invitation reuse, viewer restriction and atomic duplicate check", async (t) => {
	t.after(() => db.close());
	const [a, b] = (
		await db.query<{ id: string }>(
			"insert into users(name,password) values ('testa',''),('testb','') returning id",
		)
	).rows.map((u) => u.id);
	const run = (id: string, p: Record<string, string>, v?: string) =>
		db.transaction((tx) => act(tx, id, p, v));
	const { gid } = await run(a, {
		action: "create",
		name: "Test",
		goal: "9",
		currency: "USD",
	});
	await assert.rejects(db.transaction((tx) => workspace(tx, b, gid)));
	const invite = () => run(a, { action: "invite", gid, role: "Viewer" });
	const first = await invite();
	await db.query("update invites set expires=now()");
	await assert.rejects(run(b, { action: "join", code: first.code || "" }));
	const revoked = await invite();
	const active = await db.transaction((tx) => workspace(tx, a, gid));
	await run(a, { action: "revoke", gid, id: active.invites[0].id });
	await assert.rejects(run(b, { action: "join", code: revoked.code || "" }));
	const inv = await invite();
	await run(b, { action: "join", code: inv.code || "" });
	await assert.rejects(run(b, { action: "join", code: inv.code || "" }));
	await assert.rejects(
		run(b, { action: "request", gid, note: "Test", hours: "1", amount: "2" }),
	);
	await run(a, {
		action: "sol",
		gid,
		recipient: "So11111111111111111111111111111111111111112",
		note: "Test",
		hours: "1",
		amount: "2",
	});
	const id = (await db.transaction((tx) => workspace(tx, a, gid))).events[0].id;
	const post = () =>
		run(
			a,
			{ action: "verify", id, gid, signature: "fixture" },
			"Payment confirmed",
		);
	const results = await Promise.allSettled([post(), post()]);
	assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
	await assert.rejects(db.query("delete from events"));
	const read = () => db.transaction((tx) => workspace(tx, a, gid));
	await run(a, { action: "role", gid, id: b, role: "Member" });
	await assert.rejects(
		run(b, { action: "role", gid, id: b, role: "Treasurer" }),
	);
	await run(a, {
		action: "request",
		gid,
		note: "Test",
		hours: "24",
		amount: "2",
	});
	const request = (await read()).events[0].id;
	await run(a, { action: "report", gid, id: request, method: "Bank" });
	const report = (await read()).events[0].id;
	assert.equal((await read()).received, 0n);
	for (const uid of [a, b])
		await assert.rejects(run(uid, { action: "approve", gid, id: report }));
	await run(a, { action: "role", gid, id: b, role: "Treasurer" });
	await assert.rejects(run(b, { action: "invite", gid, role: "Member" }));
	await run(b, { action: "approve", gid, id: report });
	const approved = await read();
	assert.equal(approved.received, 200n);
	await assert.rejects(run(b, { action: "approve", gid, id: report }));
	await run(b, {
		action: "reverse",
		gid,
		id: approved.events[0].id,
		note: "Returned",
	});
	const reversed = await read();
	assert.equal(reversed.received, 0n);
	assert.equal(reversed.events.length, approved.events.length + 1);
	await run(a, {
		action: "edit",
		gid,
		name: "Test updated",
		goal: "10",
		due: "2027-01-01",
		wallet: "",
	});
	await run(a, { action: "archive", gid, confirm: "Test updated" });
	assert.equal((await read()).g.archived, true);
	await assert.rejects(invite());
});
