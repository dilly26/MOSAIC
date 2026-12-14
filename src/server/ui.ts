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
	`<form method=post>${hidden("action", a)}${hidden("id", id)}${contents}<button>${b}</button></form>`;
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
	return `<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><meta name=description content="Set a shared goal, split expenses and track group payments."><title>MOSAIC · Shared money</title><link rel=stylesheet href="/style.css"><link rel=icon href="/mark.svg"><script type=module src="/app.js"></script></head><body><header><a class=brand href="/"><img src="/mark.svg" alt="">MOSAIC</a>${user ? `<a href="/">My groups</a><a href="/how-it-works">How it works</a><a href="/account">Account</a>${form("logout", "", "Sign out")}` : accountLinks}</header><main>${body}</main><footer><p>Money works better together.</p><small>© ${new Date().getFullYear()} MOSAIC</small></footer></body></html>`;
}
const scanAddress = `<button type="button" class="scan" data-scan="address">${icon("scan-line")}Scan address QR</button>`;
const groupFields = (g?: Group) =>
	field("Group name", "name", g?.name, "text", 'required maxlength="90"') +
	(!g ? select("Currency", "currency", ["USD", "INR", "GBP", "EUR"]) : "") +
	field(
		"Savings goal (optional)",
		"goal",
		g?.goal ? decimal(BigInt(g.goal)) : "",
		"text",
		'inputmode="decimal"',
	) +
	field("Target date (optional)", "due", g?.due || "", "date", "") +
	fold(
		"Group wallet (optional)",
		field(
			"Solana mainnet address",
			"wallet",
			g?.wallet,
			"text",
			'autocomplete="off"',
		) +
			scanAddress +
			"<small>Members can see this address and its balance.</small>",
	);
export function home(groups: Group[], intent = "") {
	return `<h1>My groups</h1>${intent ? `<p>Choose a group to open ${h(intent)}.</p>` : ""}<div class=grid><div><section>${groups.map((g) => `<a class=row href="/g/${g.id}/${g.role === "Viewer" ? "Activity" : intent || "Overview"}">${icon("users")} ${h(g.name)} <small>${g.archived ? "Archived" : g.role} · ${g.currency}</small>${icon("arrow-right")}</a>`).join("") || "<p>Create your first group or enter an invitation code.</p>"}</section>${card("Join a group", form("join", field("Invitation code", "code"), "Join group"))}</div>${card("New group", form("create", groupFields(), "Create group"))}</div>`;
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
	if (g.role === "Viewer")
		return `<small>Viewer · Read only</small><h1>${h(g.name)}</h1>${activityPanel(w, query)}`;
	const active = members.filter((m) => !m.suspended);
	const path = "/g/" + g.id;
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
			const contributionsChart = Object.keys(w.contributions).length
				? card("Approved contributions", bars(w.contributions, true))
				: "";
			const expenseChart = Object.keys(w.categories).length
				? card("Expenses", bars(w.categories))
				: "";
			const charts =
				contributionsChart && expenseChart
					? `<div class=grid>${contributionsChart}${expenseChart}</div>`
					: contributionsChart || expenseChart;
			const goal = g.goal ? BigInt(g.goal) : null;
			const pct = goal ? Number((w.received * 10000n) / goal) / 100 : undefined;
			const progress =
				goal && pct !== undefined
					? `<progress aria-label="Goal reached" max=100 value="${Math.min(pct, 100)}"></progress><p>${pct}% of ${money(goal)} ${g.due ? "by " + h(g.due) : ""}</p>Remaining &nbsp; <strong>${money(goal > w.received ? goal - w.received : 0n)}</strong>`
					: "";
			const settings = owner
				? `<p><a href="${path}/Settings">${goal ? "Edit" : "Set"} savings goal</a></p>`
				: "";
			body = `<section class=hero><div><dl class="totals"><dt>Received</dt><dd>${money(w.received)}</dd><dt>Paid</dt><dd>${money(w.expenses)}</dd></dl>${progress}${settings}</div>${sculpture(pct === undefined ? undefined : Math.min(pct, 100))}</section>${charts}${w.events.length ? card("Recent activity", recentActivity(w)) : ""}`;
			break;
		}
		case "Contributions":
			body = await contributions(ctx);
			break;
		case "Expenses": {
			const people = active
				.map(
					(m) =>
						`<div class=row><label><input type=checkbox name="use${m.id}" checked>${h(m.name)}</label>${field("Share", m.id, "", "text", `data-share inputmode="decimal" aria-label="Share for ${h(m.name)}"`)}</div>`,
				)
				.join("");
			body = `<div class="grid expenses"><div>${expenseSummary(w, money)}${balancePanel(w, uid, manager, name, money)}</div>${can ? card("Add an expense", form("expense", field("Description", "note", "", "text", 'required maxlength="90"') + field(`Amount (${g.currency})`, "amount", "", "text", 'required inputmode="decimal"') + field("Category", "category", "", "text", 'required maxlength="90"') + field("Date", "date", new Date().toISOString().slice(0, 10), "date") + `<label>Split method<select name="mode"><option value="equal">Equally</option><option value="fixed">By amount</option><option value="percent">By percentage</option></select></label>` + people + `<div data-split-preview data-currency="${h(g.currency)}" role="status" aria-live="polite" aria-atomic="true"></div>`, "Save expense")) : ""}</div>`;
			break;
		}
		case "Activity":
			body = activityPanel(w, query);
			break;
		case "Treasury":
			body = (
				await Promise.all([
					treasury(g.wallet, owner ? path : ""),
					g.wallet ? historyPanel(g.wallet, g.id) : "",
				])
			).join("");
			break;
		case "Settings": {
			const roles = ["Member", "Viewer", "Treasurer"];
			body = `<div class=grid><div>${card("Members", members.map((m) => memberRow(m, owner, roles)).join(""))}${owner ? card("Invite someone", form("invite", select("Access", "role", roles) + "<small>Viewers can only review transactions. Members can add expenses and report payments. Treasurers can also request, approve and record payments.</small>", "Create invitation") + w.invites.map((i) => form("revoke", i.role + " · " + stamp(i.expires), "Revoke", i.id)).join("")) : ""}</div>${owner ? card("Group settings", form("edit", groupFields(g), "Save changes") + fold("Archive group", form("archive", field("Enter the group name to make this group permanently read-only", "confirm"), "Archive group"))) : card("Access", "Private · " + g.role)}</div>`;
			break;
		}
	}
	return `<small>${g.archived ? "Archived" : "Private"} · ${active.length} ${active.length === 1 ? "member" : "members"} · ${g.currency}</small><h1>${h(g.name)}</h1><nav>${tabs.map((t, i) => `<a href="${path}/${t}" ${tab === t ? 'aria-current="page"' : ""}>${icon(["layout-grid", "hand-coins", "receipt", "wallet", "history", "settings"][i])}${t}</a>`).join("")}</nav>${body}`;
}
function expenseSummary(w: Workspace, money: (value: bigint) => string) {
	const categories = Object.entries(w.categories);
	const link = w.events.some((e) => e.kind === "Expense")
		? `<a href="/g/${h(w.g.id)}/Activity?type=Expense">View expenses ${icon("arrow-right")}</a>`
		: "";
	return `<section class="expense-summary"><h2>Total expenses</h2><strong>${money(w.expenses)}</strong>${link}${categories.length ? fold("By category", chart(categories, money)) : ""}</section>`;
}
function balancePanel(
	w: Workspace,
	uid: string,
	manager: boolean,
	name: (id: string) => string,
	money: (value: bigint) => string,
) {
	if (!w.payments.length) return "";
	const personal = w.balances[uid] ?? 0n;
	const signed = (value: bigint) =>
		value > 0n ? `+${money(value)}` : `−${money(-value)}`;
	const summary =
		personal === 0n
			? ""
			: `<div class="row"><span>Your balance</span><strong>${signed(personal)}</strong></div>`;
	const breakdown = chart(
		Object.entries(w.balances)
			.filter(([, value]) => value !== 0n)
			.map(([id, value]) => [name(id), value]),
		signed,
	);
	const payments = w.payments
		.map(({ from, to, amount }, index) =>
			fold(
				`Payment ${index + 1} · ${money(amount)}`,
				`<p>${h(name(from))} → ${h(name(to))}</p>${manager ? form("settle", hidden("from", from) + hidden("to", to) + hidden("amount", String(amount)) + "<small>This records a payment without sending money.</small>", "Record as paid") : ""}`,
			),
		)
		.join("");
	return card(
		"Pending payments",
		summary + payments + fold("Balances by member", breakdown),
	);
}
function memberRow(
	m: Workspace["members"][number],
	owner: boolean,
	roles: string[],
) {
	const label = `${h(m.name)} · ${h(m.role)}${m.suspended ? " · Suspended" : ""}`;
	if (!owner || m.role === "Owner") return `<div class=row>${label}</div>`;
	if (m.suspended)
		return fold(
			label,
			form(
				"restore",
				`<p>Restore access as ${h(m.role)}?</p>`,
				"Restore access",
				m.id,
			),
		);
	return fold(
		label,
		form("role", select("Role", "role", roles, m.role), "Update role", m.id) +
			form(
				"suspend",
				"<p>Suspending access keeps past records and balances. You can restore access later.</p>",
				"Suspend access",
				m.id,
			),
	);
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
			.map(([k, v, pool]) => {
				const label = pool
					? `<a href="https://www.geckoterminal.com/solana/pools/${h(pool)}">${h(k)}</a>`
					: h(k);
				return `<div class="row"><span>${label}</span><strong>${format(v)}</strong><progress aria-hidden="true" class="${v < 0n ? "negative" : ""}" max=1000 value="${((v < 0n ? -v : v) * 1000n) / max}"></progress></div>`;
			})
			.join("") || "<p>No entries yet.</p>"
	);
}
async function contributions({ w, uid, manager, can, name }: Context) {
	const needsReviewer =
		can &&
		w.g.role === "Owner" &&
		!w.members.some((m) => !m.suspended && m.role === "Treasurer");
	const reviewerHelp = needsReviewer
		? `<p>You can’t approve your own payment. <a href="/g/${h(w.g.id)}/Settings">Choose a treasurer in Settings</a> to review it.</p>`
		: "";
	const fields = (unit: string) =>
		field("Purpose", "note", "", "text", 'required maxlength="90"') +
		field(
			`Amount (${unit})`,
			"amount",
			"",
			"text",
			'required inputmode="decimal"',
		) +
		field(
			"Expires in hours",
			"hours",
			"24",
			"number",
			'required min="1" max="720"',
		);
	const forms = manager
		? card(
				"New request",
				`<details name="request-type" open><summary>Group contribution · ${h(w.g.currency)}</summary>${form("request", fields(h(w.g.currency)), "Create request")}</details>
		<details name="request-type"><summary>Test a SOL payment</summary>${form(
			"sol",
			"Solana devnet · Test funds only" +
				field("Recipient address", "recipient") +
				scanAddress +
				fields("SOL"),
			"Create test request",
		)}</details>`,
			)
		: "";
	const confirmed = w.events.filter((e) => e.kind === "Payment confirmed");
	const total = confirmed.reduce((n, e) => n + BigInt(e.amount), 0n);
	const requests = w.events.filter(
		(e) => e.kind === "Request" || e.kind === "SOL request",
	);
	const items = [];
	let payable = false;
	let showReviewerHelp = false;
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
		else if (approved && report)
			controls = w.reversed.has(approved.id)
				? "Reversed"
				: `Approved · ${h(report.details.method)}`;
		else if (report) {
			if (report.actor === uid) showReviewerHelp = true;
			controls =
				"Reported by " +
				h(name(report.actor)) +
				" · " +
				h(report.details.method) +
				(manager && report.actor !== uid
					? form("approve", "", "Approve", report.id) +
						form("reject", "", "Reject", report.id)
					: " · Pending review");
		} else if (e.kind === "Request") {
			if (!expired) showReviewerHelp = true;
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
		} else {
			if (!expired && can) payable = true;
			const link = uri(e);
			controls = `<p>${expired ? "Expired" : children[0]?.kind || "Pending"}</p>${expired || !can ? "" : `<div data-transfer><p>Switch your wallet to Solana devnet first. Cancel if you see another network.</p><code>${h(e.details.recipient)}</code><a href="${h(link)}"><img class=qr src="${await QRCode.toDataURL(link, { width: 300 })}" alt="Open Devnet SOL payment in wallet">Open in a wallet app</a><button type=button hidden data-pay="${e.id}" data-recipient="${h(e.details.recipient)}" data-expiry="${Date.parse(e.details.expires)}">Pay with connected wallet</button><p role=status></p></div>`}${can ? form("verify", fold("Enter a transaction signature", field("Transaction signature", "signature", "", "text", "")), "Check payment", e.id) : ""}`;
		}
		items.push(
			card(
				h(e.note),
				`<strong>${entryAmount(e, w.g.currency)}</strong>${paid || report || expired ? "" : `<p>Expires ${stamp(e.details.expires)}</p>`}<div>${controls}</div>`,
			),
		);
	}
	const hasSol = requests.some((e) => e.kind === "SOL request");
	const wallet = payable ? '<div id="wallet">Looking for wallets…</div>' : "";
	const scan = payable
		? `<button class="scan" type="button" data-scan="payment">${icon("scan-line")}Scan payment QR</button>`
		: "";
	const guidance =
		!manager && can && !payable
			? "<p>Ask the owner or treasurer to create a test request. You can pay it here.</p>"
			: "";
	const summary = hasSol
		? `<strong>${decimal(total, 9)} SOL confirmed</strong><p>Test payments do not count toward your goal.</p>`
		: "";
	const devnet =
		hasSol || guidance
			? card("Devnet payments", wallet + summary + guidance)
			: "";
	const controls = devnet + forms;
	if (!items.length)
		return `<div class="request-panel">${controls || card("Requests", "<p>No open requests.</p>")}</div>`;
	return `${scan}<div class=grid><div>${showReviewerHelp ? reviewerHelp : ""}${items.join("")}</div>${controls ? `<div>${controls}</div>` : ""}</div>`;
}
export function dailyPrices(data: [number, bigint][]) {
	const days = new Map<number, [number, bigint]>();
	for (const point of data) days.set(Math.floor(point[0] / 86400000), point);
	return [...days.values()];
}
export function priceMovement(data: [number, bigint][]) {
	if (data.length < 2) return "";
	const [start, first] = data[0];
	const [end, last] = data[data.length - 1];
	const delta = last - first;
	const percent = ((delta < 0n ? -delta : delta) * 10000n + first / 2n) / first;
	const change =
		delta === 0n
			? "Unchanged"
			: `${delta > 0n ? "Up" : "Down"} ${percent ? decimal(percent) + "%" : "less than 0.01%"}`;
	return `<p><strong>${change}</strong></p><small>${stamp(start)} – ${stamp(end)}</small>`;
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
	return `<div class="trend"><small>High ${decimal(high / 1000000n)} USD</small><svg viewBox="-6 -6 612 172" aria-hidden="true"><polyline fill="none" points="${points}" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><circle cx="${coords[coords.length - 1][0]}" cy="${coords[coords.length - 1][1]}" r="6"/></svg><small>Low ${decimal(low / 1000000n)} USD</small><label>Explore prices<input type="range" min="0" max="${data.length - 1}" value="${data.length - 1}" aria-valuetext="${h(ticks.at(-1))}" data-ticks="${h(JSON.stringify(ticks))}"></label><output>${ticks.at(-1)}</output></div>`;
}
async function treasury(wallet: string, ownerPath: string) {
	const [balances, { current, series, liquidity }] = await Promise.all([
		wallet ? holdings(wallet, true).catch(() => undefined) : undefined,
		market(),
	]);
	const usd = (v: bigint) =>
		"$" + decimal(v).replace(/\B(?=(\d{3})+\.)/g, ",") + " USD";
	let assets = wallet
		? "Balances unavailable. Refresh to retry."
		: ownerPath
			? `<a href="${h(ownerPath)}/Settings">Add wallet address ${icon("arrow-right")}</a>`
			: "No wallet linked.";
	if (balances) {
		const { allocation, subtotal, complete } = treasuryEstimate(
			balances,
			current?.value,
		);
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
				(complete ? "Estimated value · " : "Partial estimate · ") +
				usd(subtotal)
			: complete
				? "No SOL or USDC balance."
				: "Estimate unavailable.";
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
	const prices = series && dailyPrices(series.value.prices);
	const unique = new Map(
		liquidity?.value.data.map((p) => [p.id, p.attributes]),
	);
	return `<p><a href="https://www.coingecko.com/">Data provided by Coingecko</a> · Estimated prices</p><div class=grid>${card("Group wallet", assets + (wallet ? fold("Mainnet address", `<code>${h(wallet)}</code>`) : ""))}${card("Market prices", spot ? spot + "Retrieved " + stamp(current?.at || 0) : "Prices unavailable.")}${card(
		"SOL · Last 7 days",
		series && prices?.length
			? priceMovement(series.value.prices) +
					trend(series.value.prices) +
					fold(
						"Daily prices",
						chart(
							prices.map(([t, p]) => [stamp(t), p]),
							(v) => usd(v / 1000000n),
						),
					) +
					"Updated " +
					stamp(series.at)
			: "History unavailable.",
	)}${card(
		"Pools that include USDC",
		liquidity && unique.size
			? "<p>Reported value of both assets in each pool. Token names can be copied. Check the address before trading.</p>" +
					chart(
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
					"<a href='https://www.geckoterminal.com/'>On-chain data provided by GeckoTerminal</a> · Reserves do not guarantee a sale. Checked " +
					stamp(liquidity.at)
			: "Pool data unavailable.",
	)}</div><a href="">Refresh treasury</a>`;
}
