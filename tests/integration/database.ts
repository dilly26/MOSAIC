import { after, test } from "node:test";
import assert from "node:assert/strict";
process.env.NODE_ENV = "test";
const { db } = await import("../../src/server/db.ts");
const { act, list, workspace } = await import("../../src/server/groups.ts");
after(() => db.close());
test("empty migration, isolation, invitation reuse, viewer restriction and atomic duplicate check", async () => {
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
	const stored = (
		await db.query<{ name: string; sealed: boolean }>(
			"select name,sealed from groups where id=$1",
			[gid],
		)
	).rows[0];
	assert.equal(stored.sealed, true);
	assert.notEqual(stored.name, "Test");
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
	assert.equal((await read()).g.goal, "1000");
	const clear = {
		action: "edit",
		gid,
		name: "Test updated",
		goal: "",
		wallet: "",
		due: "2027-01-01",
	};
	await assert.rejects(run(a, { ...clear, goal: "0" }));
	await run(a, clear);
	const cleared = await read();
	assert.equal(cleared.g.goal, null);
	assert.equal(cleared.g.due, null);
	assert.equal(cleared.received, reversed.received);
	await run(a, { action: "archive", gid, confirm: "Test updated" });
	assert.equal((await read()).g.archived, true);
	await assert.rejects(invite());
});

test("only owners suspend and restore access, preserving debts and settlements", async () => {
	const [owner, member] = (
		await db.query<{ id: string }>(
			"insert into users(name,password) values ('owner_test',''),('member_test','') returning id",
		)
	).rows.map((row) => row.id);
	const run = (uid: string, fields: Record<string, string>) =>
		db.transaction((tx) => act(tx, uid, fields));
	const { gid } = await run(owner, {
		action: "create",
		name: "Access test",
		goal: "50",
		currency: "USD",
	});
	const read = (uid: string) => db.transaction((tx) => workspace(tx, uid, gid));
	const invite = () => run(owner, { action: "invite", gid, role: "Treasurer" });
	await run(member, { action: "join", code: (await invite()).code ?? "" });
	const expense = {
		action: "expense",
		gid,
		note: "Shared expense",
		amount: "10",
		category: "Other",
		date: "2026-01-01",
		mode: "equal",
		[`use${owner}`]: "on",
		[`use${member}`]: "on",
	};
	await run(owner, expense);
	const suspend = { action: "suspend", gid, id: member };
	await assert.rejects(run(member, suspend));
	await assert.rejects(run(owner, { ...suspend, id: owner }));
	await assert.rejects(
		db.query("update members set suspended=true where uid=$1", [owner]),
	);
	await run(owner, suspend);
	const suspended = await read(owner);
	assert.equal(suspended.events[0].kind, "Access suspended");
	assert.equal(suspended.events[0].details.member, member);
	assert.equal(suspended.balances[member], -500n);
	assert.deepEqual(await db.transaction((tx) => list(tx, member)), []);
	await assert.rejects(read(member));
	await assert.rejects(run(member, expense));
	await assert.rejects(run(owner, expense), /Group access changed/);
	await assert.rejects(run(owner, suspend));
	await assert.rejects(
		run(owner, { action: "role", gid, id: member, role: "Viewer" }),
	);
	await assert.rejects(
		run(member, { action: "join", code: (await invite()).code ?? "" }),
		/already belong/,
	);
	await assert.rejects(read(member));
	await run(owner, {
		action: "settle",
		gid,
		from: member,
		to: owner,
		amount: "500",
	});
	const restore = { action: "restore", gid, id: member };
	await assert.rejects(run(member, restore));
	await run(owner, restore);
	const restored = await read(member);
	assert.equal(restored.g.role, "Treasurer");
	assert.equal(restored.balances[member], 0n);
	assert.equal(restored.events[0].kind, "Access restored");
	assert.equal(restored.events[0].actor, owner);
	await assert.rejects(run(owner, restore));
	await run(member, expense);
	assert.equal((await read(owner)).balances[member], 500n);
});
