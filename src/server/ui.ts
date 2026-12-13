import type { User } from "./db.ts";
import type { Group, Workspace } from "./groups.ts";
import { decimal } from "../lib/money.ts";
import { uri, holdings } from "./chain.ts";
import { freshness, market, treasuryEstimate } from "./market.ts";
import QRCode from "qrcode";
import { h, activityPanel, recentActivity, entryAmount } from "./activity.ts";
export { h, csv } from "./activity.ts";
import { historyPanel } from "./history.ts";
const icon = (name: string) =>
	`<i data-lucide="${name}" aria-hidden="true"></i>`;
const hidden = (name: string, v: string) =>
	`<input type=hidden name="${name}" value="${h(v)}">`;
const field = (
	label: string,
	name: string,
	v = "",
	type = "text",
	extra = "required",
) =>
	`<label>${label}<input name="${name}" type="${type}" value="${h(v)}" ${extra}></label>`;
const select = (label: string, name: string, opts: string[], v = "") =>
	`<label>${label}<select name="${name}">${opts.map((o) => `<option ${v === o ? "selected" : ""}>${h(o)}</option>`).join("")}</select></label>`;
const form = (a: string, contents: string, b: string, id = "") =>
	`<form method=post ${a === "expense" ? 'enctype="multipart/form-data"' : ""}>${hidden("action", a)}${hidden("id", id)}${contents}<button>${b}</button></form>`;
const card = (title: string, body: string) =>
	`<section><h2>${title}</h2>${body}</section>`;
const fold = (title: string, body: string) =>
	`<details><summary>${title}</summary>${body}</details>`;
const stamp = (d: Date | number | string) =>
	new Date(d).toISOString().replace("T", " ").slice(0, 19) + " UTC";
const sculpture = (pct?: number) =>
	`<div class="art" aria-hidden="true" data-progress="${pct ?? ""}"><img src="/mark.svg" alt=""></div>`;
export function page(body: string, user?: User) {
	const accountLinks = `<nav class="account-nav" aria-label="Account"><a href="/how-it-works">How it works</a><a href="/login">Log in</a><a href="/register" class="signup-link">Sign up</a></nav>`;
	return `<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><meta name=description content="Plan shared goals, split expenses and keep a group ledger."><title>MOSAIC · Shared money</title><link rel=stylesheet href="/style.css"><link rel=icon href="/mark.svg"><script type=module src="/app.js"></script></head><body><header><a class=brand href="/"><img src="/mark.svg" alt="">MOSAIC</a>${user ? `<a href="/">My groups</a><a href="/how-it-works">How it works</a><span>${h(user.name)}</span>${form("logout", "", "Sign out")}` : accountLinks}</header><main>${body}</main><footer><strong class="footer-brand">MOSAIC</strong><p>Money works better together.</p><small>© ${new Date().getFullYear()} MOSAIC</small></footer></body></html>`;
}
const groupFields = (g?: Group) =>
	field("Group name", "name", g?.name) +
	(!g ? select("Currency", "currency", ["USD", "INR", "GBP", "EUR"]) : "") +
	field("Goal", "goal", g ? decimal(BigInt(g.goal)) : "") +
	field("Target date (optional)", "due", g?.due || "", "date", "") +
	field("Mainnet treasury address (optional)", "wallet", g?.wallet, "text", "");
export function home(groups: Group[], intent = "") {
	return `<h1>My groups</h1><p><a href="/how-it-works">How it works</a></p>${intent ? "<p>Choose, join or create a group to open " + h(intent) + ".</p>" : ""}<div class=grid><div>${card("Private groups", groups.map((g) => `<a class=row href="/g/${g.id}/${intent || "Overview"}">${icon("users")} ${h(g.name)} <small>${g.archived ? "Archived" : g.role} · ${g.currency}</small>${icon("arrow-right")}</a>`).join("") || "<p>No groups yet. Start one or use an invitation.</p>")}${card("Join a group", form("join", field("Invitation code", "code"), "Join group"))}</div>${card("New group", form("create", groupFields(), "Create group"))}</div>`;
}
export const tabs = [
	"Overview",
	"Contributions",
	"Expenses",
	"Treasury",
	"Activity",
	"Settings",
];
export async function group(
	w: Workspace,
	uid: string,
	tab: string,
	query = new URLSearchParams(),
) {
	const { g, members } = w;
	const path = "/g/" + g.id;
	const pct = Number((w.received * 100n) / BigInt(g.goal));
	const money = (n: bigint) => g.currency + " " + decimal(n);
	const name = (id: string) => members.find((m) => m.id === id)?.name ?? "";
	const bars = (r: Record<string, bigint>, people = false) =>
		chart(
			Object.entries(r).map(([k, n]) => [people ? name(k) : k, n]),
			money,
		);
	const can = !g.archived && g.role !== "Viewer",
		manager = can && g.role !== "Member",
		owner = can && g.role === "Owner";
	const ctx = { w, uid, can, manager, name };
	let body = "";
	switch (tab) {
		case "Overview": {
			const left = BigInt(g.goal) - w.received;
			body = `<section class=hero><div><small>Money received · Approved off-chain</small><h1>${money(w.received)}</h1><progress aria-label="Goal reached" max=100 value="${Math.min(pct, 100)}"></progress><p>${pct}% of ${money(BigInt(g.goal))} ${g.due ? "by " + h(g.due) : ""}</p>Remaining &nbsp; <strong>${money(left > 0n ? left : 0n)}</strong></div>${sculpture(Math.min(pct, 100))}</section><div class="workspace-actions"><a href="${path}/Contributions">${manager ? "Request a contribution" : "View contribution requests"}</a><a href="${path}/Expenses">${can ? "Record a shared expense" : "View shared expenses"}</a><a href="${path}/Treasury">Review treasury value</a></div><div class=grid>${card("Contributions", bars(w.contributions, true))}${card("Expenses · " + money(w.expenses), bars(w.categories))}</div>${card("Recent activity", recentActivity(w))}`;
			break;
		}
		case "Contributions":
			body = await contributions(ctx);
			break;
		case "Expenses": {
			const personal = w.balances[uid];
			const people = members
				.map(
					(m) =>
						`<div class=row><label><input type=checkbox name="use${m.id}" checked>${h(m.name)}</label>${field("Share", "" + m.id, "", "text", "data-share")}</div>`,
				)
				.join("");
			body = `<div class=grid><div>${card("Your balance", personal === 0n ? "You are settled." : (personal > 0n ? "You should receive " : "You owe ") + money(personal > 0n ? personal : -personal))}${card("Who owes what", `<p>Positive balances show who should receive money. Negative balances show who owes it.</p>${bars(w.balances, true)}`)}${card("Settle up", w.payments.map((s) => `<p>${h(name(s.from))} pays ${h(name(s.to))} · ${money(s.amount)}</p>${manager ? form("settle", hidden("from", s.from) + hidden("to", s.to) + hidden("amount", String(s.amount)), "Record as paid") : ""}`).join("") || "All settled.")}</div>${can ? card("Add an expense", form("expense", "<p>Paid by you · " + g.currency + "</p>" + field("Description", "note") + field("Amount", "amount") + field("Category", "category") + field("Date", "date", new Date().toISOString().slice(0, 10), "date") + select("Split", "mode", ["equal", "fixed", "percent"]) + people + field("Receipt (optional, JPEG or PNG up to 2 MB)", "receipt", "", "file", 'accept="image/jpeg,image/png"'), "Save expense")) : card("Expenses", bars(w.categories))}</div>`;
			break;
		}
		case "Activity":
			body = activityPanel(w, query);
			break;
		case "Treasury":
			body = (
				await Promise.all([
					treasury(g.wallet, g.currency, BigInt(g.goal)),
					g.wallet
						? historyPanel(g.wallet)
						: owner
							? '<a href="' +
								path +
								'/Settings">Add a treasury address in Settings</a>'
							: "",
				])
			).join("");
			break;
		case "Settings": {
			const roles = ["Member", "Viewer", "Treasurer"];
			body = `<div class=grid><div>${card("Members", members.map((m) => `<div class=row>${h(m.name)} ${owner && m.role !== "Owner" ? form("role", select("Role", "role", roles, m.role), "Update", m.id) : m.role}</div>`).join(""))}${owner ? card("Invite someone", form("invite", select("Access", "role", roles), "Create invitation") + w.invites.map((i) => form("revoke", i.role + " · " + stamp(i.expires), "Revoke", i.id)).join("")) : ""}</div>${owner ? card("Group settings", form("edit", groupFields(g), "Save changes") + fold("Archive group", form("archive", field("Type the group name to permanently lock changes", "confirm"), "Archive group"))) : card("Access", "Private · " + g.role)}</div>`;
			break;
		}
	}
	return `<small>${g.archived ? "Archived" : "Private"} · ${members.length} people · ${g.currency}</small><h1>${h(g.name)}</h1><nav>${tabs.map((t, i) => `<a href="${path}/${t}" ${tab === t ? 'aria-current="page"' : ""}>${icon(["layout-grid", "hand-coins", "receipt", "wallet", "history", "settings"][i])}${t}</a>`).join("")}</nav>${body}<p>Updated ${stamp(Date.now())}</p>`;
}
type Context = {
	w: Workspace;
	uid: string;
	can: boolean;
	manager: boolean;
	name: (id: string) => string;
};
function chart(
	data: [string, bigint, string?][],
	format: (v: bigint) => string,
) {
	const max = data.reduce(
		(a, [, v]) => (a > v && a > -v ? a : v < 0n ? -v : v),
		1n,
	);
	return (
		data
			.map(([k, v, pool]) =>
				fold(
					`<span>${h(k)} · ${format(v)}</span><progress aria-label="${h(k)}" class="${v < 0n ? "negative" : ""}" max=1000 value="${((v < 0n ? -v : v) * 1000n) / max}"></progress>`,
					"Relative to largest bar · " +
						decimal(((v < 0n ? -v : v) * 10000n) / max) +
						"%" +
						(pool
							? ` · <a href="https://www.geckoterminal.com/solana/pools/${h(pool)}">View pool ${h(pool.slice(0, 6))}…</a>`
							: ""),
				),
			)
			.join("") || "<p>No entries yet.</p>"
	);
}
async function contributions({ w, uid, manager, can, name }: Context) {
	const fields =
		field("Purpose", "note") +
		field("Amount", "amount") +
		field("Valid for (hours)", "hours", "24", "number");
	const forms = manager
		? card(
				"Request money",
				form("request", w.g.currency + fields, "Create request") +
					fold(
						"Test a SOL payment",
						form(
							"sol",
							"Devnet only · No real funds" +
								field("Recipient address", "recipient") +
								fields,
							"Create test request",
						),
					),
			)
		: "";
	const confirmed = w.events.filter((e) => e.kind === "Payment confirmed");
	const total = confirmed.reduce((n, e) => n + BigInt(e.amount), 0n);
	const requests = w.events.filter(
		(e) => e.kind === "Request" || e.kind === "SOL request",
	);
	const items = [];
	for (const e of requests) {
		const children = w.events.filter((x) => x.parent === e.id);
		const report = children.find(
			(x) =>
				x.kind === "Reported" &&
				!w.events.some((r) => r.parent === x.id && r.kind === "Rejected"),
		);
		const approved =
			report &&
			w.events.find((x) => x.parent === report.id && x.kind === "Approved");
		const paid = children.find((x) => x.signature);
		const expired = Date.parse(e.details.expires) <= Date.now();
		let controls = "";
		if (paid)
			controls = `<a href="https://explorer.solana.com/tx/${h(paid.signature)}?cluster=devnet">Payment confirmed · Devnet</a>`;
		else if (approved)
			controls = w.reversed.has(approved.id)
				? "Reversed"
				: "Approved · Off-chain";
		else if (report)
			controls =
				"Reported by " +
				h(name(report.actor)) +
				" · " +
				report.details.method +
				(manager && report.actor !== uid
					? form("approve", "", "Approve", report.id) +
						form("reject", "", "Reject", report.id)
					: " · Awaiting another manager");
		else if (e.kind === "Request")
			controls = expired
				? "Expired"
				: can
					? form(
							"report",
							select("How you paid", "method", ["Cash", "Bank", "Other"]),
							"Report payment",
							e.id,
						)
					: "Pending";
		else {
			const link = uri(e);
			controls = `<p>${expired ? "Expired" : children[0]?.kind || "Pending"} · Devnet only. Switch your wallet to devnet before scanning.</p><code>${h(e.details.recipient)}</code>${expired ? "" : `<a href="${h(link)}"><img class=qr src="${await QRCode.toDataURL(link, { width: 300 })}" alt="Open Devnet SOL payment in wallet">Open wallet</a>${can ? `<button type=button hidden data-pay="${e.id}">Pay with connected wallet · Devnet</button><p role=status></p>` : ""}`}${can ? form("verify", fold("Enter a signature manually", field("Transaction signature", "signature", "", "text", "")) + "<p>Leave blank to find the transfer automatically.</p>", "Check payment", e.id) : ""}`;
		}
		items.push(
			card(
				h(e.note),
				`<strong>${entryAmount(e, w.g.currency)}</strong><p>Expires ${stamp(e.details.expires)}</p>${controls}`,
			),
		);
	}
	return `<div class=grid><div>${items.join("") || "<p>No requests yet.</p>"}</div><div>${forms}${requests.some((e) => e.kind === "SOL request") ? card("Devnet payments", "<strong>" + decimal(total, 9) + " SOL confirmed</strong><p>Test funds stay separate from the savings goal. After sending once, check the payment here.</p>") : ""}${card("My wallet · Devnet", '<div id="wallet">Looking for wallets…</div>')}</div></div>`;
}
function trend(data: [number, bigint][]) {
	let low = data[0][1],
		high = low;
	for (const [, value] of data) {
		if (value < low) low = value;
		if (value > high) high = value;
	}
	const start = data[0][0],
		span = data[data.length - 1][0] - start;
	const coords = data.map(([time, n]) => [
		Math.round((600 * (time - start)) / (span || 1)),
		high === low ? 80 : Number(((high - n) * 160n) / (high - low)),
	]);
	const points = coords.map((pair) => pair.join(",")).join(" ");
	const ticks = data.map(
		([t, v]) => stamp(t) + " · $" + decimal(v, 8) + " USD",
	);
	return `<div class="trend"><small>High ${decimal(high / 1000000n)} USD</small><svg viewBox="-6 -6 612 172" aria-hidden="true"><polyline fill="none" points="${points}" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><circle cx="${coords[coords.length - 1][0]}" cy="${coords[coords.length - 1][1]}" r="6"/></svg><small>Low ${decimal(low / 1000000n)} USD</small><label>Explore prices<input type="range" min="0" max="${data.length - 1}" value="${data.length - 1}" data-ticks="${h(JSON.stringify(ticks))}"></label><output>${ticks.at(-1)}</output></div>`;
}
async function treasury(wallet: string, currency: string, goal: bigint) {
	const [balances, { current, series, liquidity }] = await Promise.all([
		wallet ? holdings(wallet, true).catch(() => undefined) : undefined,
		market(),
	]);
	const usd = (v: bigint) =>
		"$" + decimal(v).replace(/\B(?=(\d{3})+\.)/g, ",") + " USD";
	let assets = wallet
		? "Balances unavailable. Refresh to retry."
		: "An owner can add a treasury address in Settings.";
	let coverage =
		currency === "USD"
			? "<p>Estimated goal coverage requires a treasury address, complete SOL and USDC balances, and current prices for assets held.</p>"
			: "<p>Treasury values are in USD. This group uses " +
				h(currency) +
				" for its goal.</p>";
	if (balances) {
		const { allocation, subtotal, complete } = treasuryEstimate(
			balances,
			current?.value,
		);
		if (currency === "USD" && complete) {
			const percentage = decimal((subtotal * 10000n) / goal);
			coverage =
				"<p><strong>" +
				percentage +
				"%</strong> of the " +
				usd(goal) +
				" target at current SOL and USDC reference prices.</p><p>Approved contributions and recorded expenses remain in the group ledger.</p>";
		}
		assets =
			"Solana mainnet · " +
			stamp(balances.at) +
			"<p>" +
			decimal(balances.sol, 9) +
			" SOL</p><p>" +
			(balances.usd === undefined
				? "USDC unavailable"
				: decimal(balances.usd, 6) + " USDC") +
			"</p>";
		assets += allocation.length
			? chart(
					allocation.map(([k, v]) => [
						k +
							(subtotal ? " · " + decimal((v * 10000n) / subtotal) + "%" : ""),
						v,
					]),
					usd,
				) +
				"Priced assets only · " +
				usd(subtotal)
			: complete
				? "No SOL or USDC balance."
				: "Allocation unavailable.";
	}
	const spot = current
		? Object.entries(current.value)
				.map(([k, v]) =>
					v
						? `<p>${k === "solana" ? "SOL" : "USDC"} · ${decimal(v.usd, 8).replace(/0{1,6}$/, "")}  USD · ${freshness(v.last_updated_at * 1000)} · ${stamp(v.last_updated_at * 1000)}</p>`
						: "",
				)
				.join("")
		: "";
	const prices = series?.value.prices.filter(
		(_, i, a) => i === a.length - 1 || (i + 1) % 24 === 0,
	);
	const unique = new Map(
		liquidity?.value.data.map((p) => [p.id, p.attributes]),
	);
	return `<p><a href="https://www.coingecko.com/">Data provided by CoinGecko</a> · Market estimates only</p><div class=grid>${card("Treasury allocation", assets + (wallet ? fold("Address", h(wallet)) : ""))}${card("Estimated goal coverage", coverage)}${card("Reference prices", spot ? spot + "Retrieved " + stamp(current?.at || 0) : "Prices unavailable.")}${card(
		"SOL · Last 7 days",
		series && prices?.length
			? trend(series.value.prices) +
					fold(
						"Daily samples",
						chart(
							prices.map(([t, p]) => [stamp(t), p]),
							(v) => usd(v / 1000000n),
						),
					) +
					"Historical · Retrieved " +
					stamp(series.at)
			: "History unavailable.",
	)}${card(
		"USDC pool reserves",
		liquidity && unique.size
			? chart(
					[...unique.values()].slice(0, 6).map((p) => {
						const [x, y = ""] = p.reserve_in_usd.split(".");
						return [
							p.name + " · " + p.address.slice(0, 6) + "…",
							BigInt(x + y.padEnd(2, "0").slice(0, 2)),
							p.address,
						];
					}),
					usd,
				) +
					"<a href='https://www.geckoterminal.com/'>Data from GeckoTerminal</a> · Reported liquidity varies. Reserves do not guarantee a sale. Retrieved " +
					stamp(liquidity.at)
			: "Liquidity unavailable.",
	)}</div><a href="">Refresh treasury</a>`;
}
