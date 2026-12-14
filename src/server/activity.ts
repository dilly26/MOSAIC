import { z } from "zod";
import { decimal, type Entry, recordKinds } from "../lib/money.ts";
import type { Workspace } from "./groups.ts";

export const h = (s: unknown) =>
	String(s ?? "")
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");

export function entryAmount(e: Entry, currency: string) {
	if (e.kind === "SOL request" || e.kind === "Payment confirmed")
		return `${decimal(BigInt(e.amount), 9)} SOL · Devnet`;
	return e.amount === "0" ? "" : `${currency} ${decimal(BigInt(e.amount))}`;
}

function describe(w: Workspace) {
	const names = new Map(w.members.map((m) => [m.id, m.name]));
	const name = (id: string) => names.get(id) ?? "Former member";
	const events = new Map(w.events.map((e) => [e.id, e]));
	const resolutions = new Map<string, Entry>();
	for (const e of w.events) {
		if (
			e.parent &&
			["Approved", "Rejected", "Payment confirmed"].includes(e.kind)
		)
			resolutions.set(e.parent, e);
	}
	function status(e: Entry) {
		if (w.reversed.has(e.id)) return "Reversed";
		const result = resolutions.get(e.id);
		switch (e.kind) {
			case "Reported":
				return result && w.reversed.has(result.id)
					? "Approval reversed"
					: (result?.kind ?? "Awaiting review");
			case "SOL request":
				return (
					result?.kind ??
					(Date.parse(e.details.expires) <= Date.now()
						? "Expired"
						: "Awaiting confirmation")
				);
			case "Payment confirmed":
				return "Verified on Solana devnet";
			case "Approved":
			case "Rejected":
			case "Settlement":
				return "Manual payment";
			case "Reversal":
				return "Correction";
			default:
				return "";
		}
	}
	function details(e: Entry) {
		const d = e.details;
		switch (e.kind) {
			case "Expense":
				return [
					d.category,
					d.date,
					...w.members
						.filter((m) => Object.hasOwn(d, m.id))
						.map(
							(m) =>
								`Share for ${m.name} · ${w.g.currency} ${decimal(BigInt(d[m.id]))}`,
						),
				].join(" · ");
			case "Settlement":
				return `${name(d.from)} → ${name(d.to)}`;
			case "Reported":
				return `Reported by ${name(e.actor)} · ${d.method || "Manual payment"}`;
			case "Approved":
			case "Rejected":
				return `Reported by ${name(d.member)} · ${d.method} · Reviewed by ${name(e.actor)}`;
			case "SOL request":
			case "Request":
				return d.expires
					? `Expires ${d.expires.replace("T", " ").slice(0, 19)} UTC`
					: "";
			case "Reversal": {
				const original = events.get(e.parent ?? "");
				return original
					? `${original.kind} · ${original.note} · ${name(original.actor)}`
					: "";
			}
			default:
				return "";
		}
	}
	return (e: Entry) => {
		const source =
			e.kind === "Reversal" ? (events.get(e.parent ?? "") ?? e) : e;
		const participants = new Set([
			e.actor,
			source.actor,
			source.details.member,
			source.details.from,
			source.details.to,
		]);
		if (source.kind === "Expense")
			for (const id of names.keys())
				if (Object.hasOwn(source.details, id)) participants.add(id);
		return {
			e,
			participants,
			category: source.details.category || "",
			actor: name(e.actor),
			amount: entryAmount(e, w.g.currency),
			status: status(e),
			details: details(e),
			utc: e.created.toISOString(),
		};
	};
}
type Row = ReturnType<ReturnType<typeof describe>>;
function filter(w: Workspace, query: URLSearchParams) {
	const get = (key: string) => query.get(key)?.trim() ?? "";
	const fields = {
		q: get("q").slice(0, 150),
		type: get("type"),
		category: get("category"),
		person: get("person"),
		from: get("from"),
		to: get("to"),
	};
	const clean = new URLSearchParams();
	for (const [k, v] of Object.entries(fields)) if (v) clean.set(k, v);
	const { q, type, category, person, from, to } = fields;
	const invalid =
		[from, to].some((v) => v && !z.iso.date().safeParse(v).success) ||
		(from && to && from > to);
	const rows = invalid
		? []
		: w.events.map(describe(w)).filter((r) => {
				const date = r.utc.slice(0, 10);
				if (
					(from && date < from) ||
					(to && date > to) ||
					(type && r.e.kind !== type) ||
					(category && r.category !== category) ||
					(person && !r.participants.has(person))
				)
					return false;
				return (
					!q ||
					[
						r.e.kind,
						r.e.note,
						r.status,
						r.actor,
						r.details,
						r.amount,
						r.e.signature,
						r.e.details.reference,
						r.e.details.recipient,
						r.e.id,
					]
						.join(" ")
						.toLowerCase()
						.includes(q.toLowerCase())
				);
			});
	return { rows, fields, invalid, clean };
}
function article(w: Workspace, r: Row) {
	const { e } = r;
	const canReverse =
		!w.g.archived &&
		["Owner", "Treasurer"].includes(w.g.role) &&
		!w.reversed.has(e.id) &&
		["Approved", "Expense", "Settlement"].includes(e.kind);
	const receipt =
		e.details.receipt === "yes" && w.g.role !== "Viewer"
			? ` <a href="/g/${h(w.g.id)}/receipt/${h(e.id)}">Original attachment (unverified)</a>`
			: "";
	const download =
		w.g.role !== "Viewer" &&
		!w.reversed.has(e.id) &&
		recordKinds.includes(e.kind)
			? `<a href="/g/${h(w.g.id)}/record/${h(e.id)}" download>${e.kind === "Payment confirmed" ? "Download receipt" : "Download record"}</a>`
			: "";
	const explorer =
		e.kind === "Payment confirmed" && e.signature
			? ` <a href="https://explorer.solana.com/tx/${encodeURIComponent(e.signature)}?cluster=devnet">View on Solana Explorer · Devnet</a>`
			: "";
	const note = ["Invitation revoked", "Settlement"].includes(e.kind)
		? ""
		: h(e.note);
	const reverse = canReverse
		? `<form method="post"><input type="hidden" name="action" value="reverse"><input type="hidden" name="id" value="${h(e.id)}"><label>Reason for reversal<input required maxlength="90" name="note"></label><button>Reverse entry</button></form>`
		: "";
	return `<article><div class="row"><strong>${h(e.kind)}${r.status ? " · " + h(r.status) : ""}</strong>${h(r.amount)}</div>${note}${receipt}${explorer}
 ${r.details ? (e.kind === "Settlement" ? `<details><summary>Payment details</summary>${h(r.details)}</details>` : `<div>${h(r.details)}</div>`) : ""}
 <p>${h(r.actor)} · <time datetime="${r.utc}">${r.utc.slice(0, 19).replace("T", " ")} UTC</time></p>
 <details><summary>Record ID</summary><code>${h(e.id)}</code>${download}</details>
 ${reverse ? `<details><summary>Correct this entry</summary>${reverse}</details>` : ""}</article>`;
}
export function recentActivity(w: Workspace, limit = 3) {
	return (
		w.events
			.slice(0, limit)
			.map(describe(w))
			.map(
				({ e, amount, actor, utc }) =>
					`<article><div class="row"><strong>${h(e.kind)}${w.reversed.has(e.id) ? " · Reversed" : ""}</strong>${h(amount)}</div><small>${h(actor)} · <time datetime="${utc}">${utc.slice(0, 16).replace("T", " ")} UTC</time></small></article>`,
			)
			.join("") || "<p>No activity yet.</p>"
	);
}
function options(values: string[], value: string) {
	return [...new Set(values.filter(Boolean))]
		.sort()
		.map((v) => `<option${value === v ? " selected" : ""}>${h(v)}</option>`)
		.join("");
}
export function activityPanel(w: Workspace, query: URLSearchParams) {
	const viewer = w.g.role === "Viewer";
	if (viewer)
		w = {
			...w,
			events: w.events.filter(
				(e) =>
					recordKinds.includes(e.kind) ||
					[
						"Reversal",
						"Request",
						"SOL request",
						"Reported",
						"Rejected",
						"Mismatched",
						"Pending",
						"Failed",
						"Expired",
						"Wrong network",
					].includes(e.kind),
			),
		};
	const { rows, fields: f, invalid, clean } = filter(w, query);
	const path = `/g/${h(w.g.id)}`;
	const action = `${path}/Activity`;
	const people = w.members
		.map(
			(m) =>
				`<option value="${h(m.id)}"${m.id === f.person ? " selected" : ""}>${h(m.name)}</option>`,
		)
		.join("");
	const download = `${path}/export${clean.size ? "?" + h(clean.toString()) : ""}`;
	return `<section><h2>${viewer ? "Transactions" : "Group activity"}</h2>
 <details class="receipt-check"><summary>Scan receipt</summary>
 <form method="post" enctype="multipart/form-data" action="${path}/check-receipt">
 <label>Original MOSAIC file<input type="file" name="receipt" required accept="image/png"></label>
 <small>Use the original PNG. Screenshots and edited copies won’t pass.</small>
 <button>Check file</button></form></details>
 <form method="get" action="${action}" role="search">
 <label>Search activity<input type="search" name="q" maxlength="150" value="${h(f.q)}" placeholder="Name, note or transaction"></label>
 <details${f.type || f.category || f.person || f.from || f.to ? " open" : ""}><summary>Filter records</summary><div class="grid">
 <label>Record type<select name="type"><option value="">All records</option>${options(
		w.events.map((e) => e.kind),
		f.type,
 )}</select></label>
 <label>Person<select name="person"><option value="">Everyone</option>${people}</select></label>
 <label>Expense category<select name="category"><option value="">All categories</option>${options(
		w.events.map((e) => e.details.category),
		f.category,
 )}</select></label>
 </div><div class="grid">
 <label>From (UTC)<input type="date" name="from" value="${h(f.from)}"></label>
 <label>To (UTC)<input type="date" name="to" value="${h(f.to)}"></label>
 </div></details>
 <div class="actions"><button>Apply filters</button>${clean.size ? `<a href="${action}">Clear filters</a>` : ""}</div></form>
 ${invalid ? '<p role="alert">Use valid dates with the start on or before the end.</p>' : `<p>${rows.length} of ${w.events.length} records · Newest first</p>`}
 ${rows.length ? `${viewer ? "" : `<div class="actions"><a href="${download}"><i data-lucide="download" aria-hidden="true"></i> Download CSV</a><button type="button" id="print">Print report</button></div>`}${rows.map((r) => article(w, r)).join("")}` : invalid ? "" : w.events.length ? "<p>No matching records.</p>" : "<p>No activity yet.</p>"}</section>`;
}
export function filteredCsv(w: Workspace, query: URLSearchParams) {
	const { rows } = filter(w, query);
	const quote = (v: string) =>
		'"' + (/^[\s=+@-]/.test(v) ? "'" : "") + v.replaceAll('"', '""') + '"';
	return [
		[
			"ID",
			"UTC",
			"Event",
			"User",
			"Amount",
			"Note",
			"Parent",
			"Details",
			"Signature",
			"Status",
			"Summary",
		],
		...rows.map((r) => [
			r.e.id,
			r.utc,
			r.e.kind,
			r.actor,
			r.amount,
			r.e.note,
			r.e.parent || "",
			JSON.stringify(r.e.details),
			r.e.signature || "",
			r.status,
			r.details,
		]),
	]
		.map((row) => row.map(quote).join(","))
		.join("\r\n");
}
export function csv(w: Workspace) {
	return filteredCsv(w, new URLSearchParams());
}
