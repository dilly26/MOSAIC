export const recordKinds = [
	"Approved",
	"Settlement",
	"Expense",
	"Payment confirmed",
];
export class InputError extends Error {}
export function check(
	ok: unknown,
	message = "Check the details and try again.",
): asserts ok {
	if (!ok) throw new InputError(message);
}
export function units(value: string, d = 2) {
	check(/^\d{1,10}(\.\d+)?$/.test(value), "Enter a positive amount.");
	const [a, b = ""] = value.split(".");
	check(b.length <= d, "Too many decimal places.");
	const n = BigInt(a + b.padEnd(d, "0"));
	check(n > 0n, "Enter more than zero.");
	return n;
}
export function decimal(n: bigint, d = 2) {
	const s = (n < 0n ? -n : n).toString().padStart(d + 1, "0");
	return (n < 0n ? "-" : "") + s.slice(0, -d) + "." + s.slice(-d);
}
export function split(n: bigint, mode: string, values: Record<string, string>) {
	const ids = Object.keys(values).sort();
	check(ids.length, "Select at least one person.");
	check(["equal", "fixed", "percent"].includes(mode));
	const weights = ids.map((id) => (mode === "equal" ? 1n : units(values[id])));
	const total = weights.reduce((a, b) => a + b);
	check(
		mode === "equal" || total === (mode === "fixed" ? n : 10000n),
		"Shares must add up to the full amount or 100%.",
	);
	const parts = weights.map((w) => (n * w) / total);
	let rest = n - parts.reduce((a, b) => a + b);
	for (const i of ids
		.map((_, i) => i)
		.sort((a, b) =>
			Number(((n * weights[b]) % total) - ((n * weights[a]) % total)),
		)) {
		if (rest-- <= 0n) break;
		parts[i]++;
	}
	return Object.fromEntries(ids.map((id, i) => [id, String(parts[i])]));
}
export type Entry = {
	id: string;
	kind: string;
	actor: string;
	amount: string;
	note: string;
	parent: string | null;
	created: Date;
	details: Record<string, string>;
	signature: string | null;
};
export function summary(events: Entry[], ids: string[]) {
	const balances: Record<string, bigint> = Object.fromEntries(
		ids.map((id) => [id, 0n]),
	);
	const reversed = new Set(
		events.filter((e) => e.kind === "Reversal").map((e) => e.parent),
	);
	const categories: Record<string, bigint> = Object.create(null),
		contributions: Record<string, bigint> = Object.create(null);
	let received = 0n,
		expenses = 0n;
	for (const e of events) {
		if (reversed.has(e.id)) continue;
		const n = BigInt(e.amount);
		if (e.kind === "Approved") {
			received += n;
			const id = e.details.member;
			contributions[id] = (contributions[id] ?? 0n) + n;
		}
		if (e.kind === "Expense") {
			expenses += n;
			balances[e.actor] += n;
			const c = e.details.category;
			categories[c] = (categories[c] ?? 0n) + n;
			for (const id of ids) balances[id] -= BigInt(e.details[id] ?? 0);
		}
		if (e.kind === "Settlement") {
			balances[e.details.from] += n;
			balances[e.details.to] -= n;
		}
	}
	const work = { ...balances },
		payments = [];
	for (const from of ids)
		for (const to of ids)
			if (work[from] < 0n && work[to] > 0n) {
				let amount = work[to];
				if (amount > -work[from]) amount = -work[from];
				work[from] += amount;
				work[to] -= amount;
				payments.push({ from, to, amount });
			}
	return {
		balances,
		payments,
		received,
		expenses,
		categories,
		contributions,
		reversed,
	};
}
