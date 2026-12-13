import type { Transaction } from "@electric-sql/pglite";
import { isAddress } from "@solana/kit";
import { z } from "zod";
import { rows, hash, secret, type User } from "./db.ts";
import { check, split, units, summary, type Entry } from "../lib/money.ts";
import { reference } from "./chain.ts";
export type Group = {
	id: string;
	name: string;
	currency: string;
	goal: string;
	due: string | null;
	wallet: string;
	archived: boolean;
	role: string;
};
const role = z.enum(["Viewer", "Member", "Treasurer"]);
const title = z.string().trim().min(1).max(90);
const date = z.iso.date();
const wallet = z.string().refine((v) => !v || isAddress(v));
export async function list(tx: Transaction, uid: string) {
	return rows<Group>(
		tx,
		"select g.*,g.due::text as due,role from groups g join members on g.id=gid where uid=$1 order by g.name",
		uid,
	);
}
export async function workspace(tx: Transaction, uid: string, gid: string) {
	const g = (await list(tx, uid)).find((group) => group.id === gid);
	check(g, "Group unavailable.");
	const members = await rows<User & { role: string }>(
		tx,
		"select id,name,role from members join users on users.id=uid where gid=$1 order by uid",
		gid,
	);
	const events = await rows<Entry>(
		tx,
		"select * from events where gid=$1 order by seq desc",
		gid,
	);
	const invites =
		g.role === "Owner"
			? await rows<{ id: string; role: string; expires: Date }>(
					tx,
					"select id,role,expires from invites where gid=$1 and expires>now()",
					gid,
				)
			: [];
	return {
		g,
		members,
		events,
		invites,
		...summary(
			events,
			members.map((m) => m.id),
		),
	};
}
export type Workspace = Awaited<ReturnType<typeof workspace>>;
export async function act(
	tx: Transaction,
	uid: string,
	p: Record<string, string>,
	verdict?: string,
	image?: Buffer,
) {
	const { action, id } = p;
	let gid = p.gid;
	async function append(
		kind: string,
		n: string | bigint = "0",
		note = "",
		details: Record<string, string> = {},
		parent: string | null = null,
		signature: string | null = null,
	) {
		return (
			await rows<{ id: string }>(
				tx,
				"insert into events(gid,actor,kind,amount,note,details,parent,signature) values($1,$2,$3,$4,$5,$6,$7,$8) returning id",
				gid,
				uid,
				kind,
				String(n),
				note,
				JSON.stringify(details),
				parent,
				signature,
			)
		)[0].id;
	}
	if (action === "create") {
		gid = (
			await rows<Group>(
				tx,
				"insert into groups(name,currency,goal,due,wallet) values($1,$2,$3,$4,$5) returning id",
				title.parse(p.name),
				z.enum(["USD", "EUR", "INR", "GBP"]).parse(p.currency),
				String(units(p.goal)),
				p.due ? date.parse(p.due) : null,
				wallet.parse(p.wallet ?? ""),
			)
		)[0].id;
		await rows(tx, "insert into members values($1,$2,'Owner')", gid, uid);
		await append("Group created");
		return { gid };
	}
	if (action === "join") {
		const inv = (
			await rows<{ gid: string; role: string }>(
				tx,
				"delete from invites where hash=$1 and expires>now() returning gid,role",
				hash(p.code.trim()),
			)
		)[0];
		check(inv, "Invitation expired or unavailable.");
		gid = inv.gid;
		await rows(tx, "insert into members values($1,$2,$3)", gid, uid, inv.role);
		check(!(await workspace(tx, uid, gid)).g.archived);
		await append("Joined", 0n, inv.role);
		return { gid };
	}
	const w = await workspace(tx, uid, gid),
		{ g, members, events } = w;
	const owner = g.role === "Owner",
		manager = owner || g.role === "Treasurer";
	check(!g.archived && g.role !== "Viewer", "You cannot make changes here.");
	const e = events.find((x) => x.id === id);
	const open = () => {
		check(
			e &&
				!events.some(
					(x) =>
						x.parent === id &&
						["Approved", "Rejected", "Reversal", "Payment confirmed"].includes(
							x.kind,
						),
				),
			"Already processed.",
		);
		return e;
	};
	const current = () => {
		const r = open();
		check(Date.parse(r.details.expires) > Date.now(), "Request expired.");
		return r;
	};
	switch (action) {
		case "invite": {
			check(owner);
			const code = secret();
			await rows(
				tx,
				"insert into invites(gid,hash,role) values($1,$2,$3)",
				gid,
				hash(code),
				role.parse(p.role),
			);
			await append("Invited", 0n, p.role);
			return { gid, code };
		}
		case "revoke":
			check(owner);
			await rows(tx, "delete from invites where gid=$1 and id=$2", gid, id);
			await append("Invitation revoked", 0n, id);
			break;
		case "role": {
			check(owner);
			const m = members.find((m) => m.id === id && m.role !== "Owner");
			check(m);
			await rows(
				tx,
				"update members set role=$1 where gid=$2 and uid=$3",
				role.parse(p.role),
				gid,
				id,
			);
			await append("Role changed", 0n, m.name + " • " + p.role);
			break;
		}
		case "edit":
			check(owner);
			await rows(
				tx,
				"update groups set name=$1,goal=$2,due=$3,wallet=$4 where id=$5",
				title.parse(p.name),
				String(units(p.goal)),
				p.due ? date.parse(p.due) : null,
				wallet.parse(p.wallet),
				gid,
			);
			await append("Group updated", 0n, p.name, {
				goal: p.goal,
				wallet: p.wallet,
				due: p.due,
			});
			break;
		case "archive":
			check(owner && p.confirm === g.name);
			await rows(tx, "update groups set archived=true where id=$1", gid);
			await append("Archived");
			break;
		case "request":
		case "sol": {
			check(manager);
			const expires = new Date(
				Date.now() +
					z.coerce.number().int().min(1).max(720).parse(p.hours) * 3600000,
			).toISOString();
			if (action === "sol") {
				check(
					isAddress(p.recipient) &&
						p.recipient !== "11111111111111111111111111111111",
					"Check the recipient address.",
				);
				await append("SOL request", units(p.amount, 9), title.parse(p.note), {
					expires,
					recipient: p.recipient,
					network: "devnet",
					mint: "native",
					decimals: "9",
					reference: reference(),
					quote: "Exact SOL",
				});
			} else
				await append("Request", units(p.amount), title.parse(p.note), {
					expires,
					currency: g.currency,
				});
			break;
		}
		case "report": {
			const r = current();
			check(
				r.kind === "Request" &&
					!events.some(
						(x) =>
							x.parent === id &&
							x.kind === "Reported" &&
							!events.some((y) => y.parent === x.id && y.kind === "Rejected"),
					),
				"Already reported.",
			);
			await append(
				"Reported",
				r.amount,
				r.note,
				{ method: z.enum(["Cash", "Bank", "Other"]).parse(p.method) },
				id,
			);
			break;
		}
		case "approve":
		case "reject": {
			const r = open();
			check(
				manager && r.kind === "Reported" && r.actor !== uid && r.parent,
				"Another manager must review this.",
			);
			await append(
				action === "approve" ? "Approved" : "Rejected",
				r.amount,
				r.note,
				{ member: r.actor, method: r.details.method, request: r.parent },
				id,
			);
			break;
		}
		case "verify": {
			const r = open();
			check(r.kind === "SOL request" && verdict);
			if (verdict === "Payment confirmed") {
				check(
					!(
						await rows(
							tx,
							"select id from events where signature=$1",
							p.signature,
						)
					).length,
					"Already credited.",
				);
				await append(verdict, r.amount, r.note, r.details, id, p.signature);
			} else await append(verdict, 0n, "Devnet check", {}, id);
			break;
		}
		case "expense": {
			const n = units(p.amount);
			const shares = split(
				n,
				p.mode,
				Object.fromEntries(
					members.filter((m) => p["use" + m.id]).map((m) => [m.id, p[m.id]]),
				),
			);
			const event = await append("Expense", n, title.parse(p.note), {
				receipt: image ? "yes" : "no",
				category: title.parse(p.category),
				date: date.parse(p.date),
				mode: p.mode,
				...shares,
			});
			if (image)
				await rows(
					tx,
					"insert into receipts values($1,$2,$3)",
					gid,
					event,
					image,
				);
			break;
		}
		case "settle": {
			check(manager);
			const s = w.payments.find(
				(s) =>
					s.from === p.from && s.to === p.to && String(s.amount) === p.amount,
			);
			check(s, "Balances changed. Refresh first.");
			await append("Settlement", s.amount, "Off-chain", {
				from: s.from,
				to: s.to,
			});
			break;
		}
		case "reverse": {
			const r = open();
			check(manager && ["Expense", "Settlement", "Approved"].includes(r.kind));
			await append("Reversal", r.amount, title.parse(p.note), {}, id);
			break;
		}
		default:
			check(false);
	}
	return { gid };
}
