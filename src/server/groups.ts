import { randomUUID } from "node:crypto";
import { encode, decode } from "./storage.ts";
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
	goal: string | null;
	due: string | null;
	wallet: string;
	archived: boolean;
	role: string;
};
const role = z.enum(["Viewer", "Member", "Treasurer"]);
const title = z.string().trim().min(1).max(90);
const date = z.iso.date();
const optionalGoal = (value?: string) =>
	value?.trim() ? String(units(value.trim())) : null;
const wallet = z.string().refine((v) => !v || isAddress(v));
export async function list(tx: Transaction, uid: string): Promise<Group[]> {
	const groups = await rows<Group & { sealed: boolean }>(
		tx,
		"select g.*,g.due::text as due,role from groups g join members on g.id=gid where uid=$1 and not suspended order by g.name",
		uid,
	);
	for (const group of groups)
		if (group.sealed) {
			group.name = decode(group.name, "name:" + group.id);
			group.wallet = decode(group.wallet, "wallet:" + group.id);
		}
	return groups.sort((a, b) => a.name.localeCompare(b.name));
}
export async function workspace(tx: Transaction, uid: string, gid: string) {
	const g = (await list(tx, uid)).find((group) => group.id === gid);
	check(g, "Group unavailable.");
	const members = await rows<User & { role: string; suspended: boolean }>(
		tx,
		"select id,name,role,suspended from members join users on users.id=uid where gid=$1 order by uid",
		gid,
	);
	const events = await rows<Entry>(
		tx,
		"select * from events where gid=$1 order by seq desc",
		gid,
	);
	for (const event of events) {
		if (event.details.encryptedPayload) {
			const payload = z
				.object({ note: z.string(), details: z.record(z.string(), z.string()) })
				.parse(
					JSON.parse(
						decode(
							event.details.encryptedPayload,
							JSON.stringify([
								gid,
								event.id,
								event.actor,
								event.kind,
								event.amount,
								event.parent,
								event.signature,
							]),
						),
					),
				);
			event.note = payload.note;
			event.details = payload.details;
		}
	}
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
		const eid = randomUUID();
		const encryptedPayload = encode(
			JSON.stringify({ note, details }),
			JSON.stringify([gid, eid, uid, kind, String(n), parent, signature]),
		);
		return (
			await rows<{ id: string }>(
				tx,
				"insert into events(gid,actor,kind,amount,note,details,parent,signature,id) values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id",
				gid,
				uid,
				kind,
				String(n),
				"",
				JSON.stringify({
					encryptedPayload,
					reference: details.reference,
					request: details.request,
				}),
				parent,
				signature,
				eid,
			)
		)[0].id;
	}
	if (action === "create") {
		gid = randomUUID();
		gid = (
			await rows<Group>(
				tx,
				"insert into groups(name,currency,goal,due,wallet,id,sealed) values($1,$2,$3,$4,$5,$6,true) returning id",
				encode(title.parse(p.name), "name:" + gid),
				z.enum(["USD", "EUR", "INR", "GBP"]).parse(p.currency),
				optionalGoal(p.goal),
				p.goal?.trim() && p.due ? date.parse(p.due) : null,
				encode(wallet.parse(p.wallet ?? ""), "wallet:" + gid),
				gid,
			)
		)[0].id;
		await rows(
			tx,
			"insert into members(gid,uid,role) values($1,$2,'Owner')",
			gid,
			uid,
		);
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
		const joined = await rows(
			tx,
			"insert into members(gid,uid,role) values($1,$2,$3) on conflict (gid,uid) do nothing returning uid",
			gid,
			uid,
			inv.role,
		);
		check(
			joined.length,
			"You already belong to this group. Contact its owner for access.",
		);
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
		case "suspend":
		case "restore": {
			check(owner);
			const suspended = action === "suspend";
			const member = members.find((m) => m.id === id);
			check(
				member && member.role !== "Owner" && member.suspended !== suspended,
				"Access changed. Refresh and try again.",
			);
			await rows(
				tx,
				"update members set suspended=$1 where gid=$2 and uid=$3",
				suspended,
				gid,
				id,
			);
			await append(
				suspended ? "Access suspended" : "Access restored",
				0n,
				member.name,
				{ member: id, role: member.role },
			);
			break;
		}
		case "role": {
			check(owner);
			const m = members.find((m) => m.id === id && m.role !== "Owner");
			check(m && !m.suspended);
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
				"update groups set name=$1,goal=$2,due=$3,wallet=$4,sealed=true where id=$5",
				encode(title.parse(p.name), "name:" + gid),
				optionalGoal(p.goal),
				p.goal?.trim() && p.due ? date.parse(p.due) : null,
				encode(wallet.parse(p.wallet), "wallet:" + gid),
				gid,
			);
			await append("Group updated", 0n, p.name, {
				goal: p.goal?.trim() || "",
				wallet: p.wallet,
				due: p.goal?.trim() ? p.due || "" : "",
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
			const selected = members.filter((m) => p[`use${m.id}`]);
			check(
				selected.every((m) => !m.suspended),
				"Group access changed. Refresh and choose who shares this expense.",
			);
			const shares = split(
				n,
				p.mode,
				Object.fromEntries(selected.map((m) => [m.id, p[m.id]])),
			);
			await append("Expense", n, title.parse(p.note), {
				category: title.parse(p.category),
				date: date.parse(p.date),
				mode: p.mode,
				...shares,
			});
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
