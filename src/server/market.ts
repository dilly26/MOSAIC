import { z } from "zod";
import { usdc } from "./chain.ts";
import { units } from "../lib/money.ts";
const price = z
	.number()
	.positive()
	.transform((v) => units(v.toFixed(8), 8));
const coin = z.object({
	usd: price,
	last_updated_at: z.int().positive().max(8640000000000),
});
export const prices = z.object({
	solana: coin.optional(),
	"usd-coin": coin.optional(),
});
const history = z.object({
	prices: z
		.array(z.tuple([z.int().positive().max(8640000000000000), price]))
		.min(1)
		.max(500)
		.refine((a) => a.every(([t], i) => !i || a[i - 1][0] < t)),
});
import { isAddress } from "@solana/kit";
const token = z.object({
	data: z.object({ id: z.string(), type: z.literal("token") }),
});
export const pools = z.object({
	data: z.array(
		z
			.object({
				id: z.string(),
				relationships: z.object({ base_token: token, quote_token: token }),
				attributes: z.object({
					name: z.string().max(200),
					address: z.string().refine(isAddress),
					reserve_in_usd: z.string().regex(/^\d+(\.\d+)?$/),
				}),
			})
			.refine(
				(p) =>
					p.id === "solana_" + p.attributes.address &&
					[
						p.relationships.base_token.data.id,
						p.relationships.quote_token.data.id,
					].includes("solana_" + usdc),
			),
	),
});
export const valuation = (quantity: bigint, decimals: number, p: bigint) =>
	(quantity * p) / 10n ** BigInt(decimals + 6);
export function freshness(time: number, now = Date.now()) {
	return time > now + 60000 || now - time > 300000 ? "Stale" : "Fresh";
}
export function treasuryEstimate(
	balances: { sol: bigint; usd?: bigint },
	quotes: z.infer<typeof prices> | undefined,
	now = Date.now(),
) {
	const allocation: [string, bigint][] = [];
	let complete = balances.usd !== undefined;
	for (const [id, label, quantity, decimals] of [
		["solana", "SOL", balances.sol, 9],
		["usd-coin", "USDC", balances.usd, 6],
	] as const) {
		if (quantity === undefined || quantity === 0n) continue;
		const quote = quotes?.[id];
		if (!quote || freshness(quote.last_updated_at * 1000, now) !== "Fresh") {
			complete = false;
			continue;
		}
		allocation.push([label, valuation(quantity, decimals, quote.usd)]);
	}
	const subtotal = allocation.reduce((sum, [, value]) => sum + value, 0n);
	return { allocation, subtotal, complete };
}
type Result = { raw: unknown; at: number };
const cache = new Map<string, Promise<Result>>();
let pause = 0;
async function request(path: string, ttl: number) {
	const key = process.env.COINGECKO_API_KEY;
	if (!key && process.env.NODE_ENV === "test" && process.env.LIVE_READS !== "1")
		throw Error();
	const endpoint = key
		? "https://pro-api.coingecko.com/api/v3/" + path
		: path.startsWith("onchain/")
			? "https://api.geckoterminal.com/api/v2/" + path.slice(8)
			: "https://api.coingecko.com/api/v3/" + path;
	const old = cache.get(path);
	if (old && Date.now() - (await old).at < ttl) return old;
	if (cache.get(path) !== old) return cache.get(path);
	if (Date.now() < pause) throw Error();
	const pending = (async () => {
		const res = await fetch(endpoint, {
			headers: key ? { "x-cg-pro-api-key": key } : {},
			signal: AbortSignal.timeout(6000),
			redirect: "error",
		});
		if (res.status === 429) pause = Date.now() + 60000;
		if (!res.ok) throw Error();
		return { raw: await res.json(), at: Date.now() };
	})();
	cache.set(path, pending);
	try {
		return await pending;
	} catch {
		cache.delete(path);
		throw Error();
	}
}
async function load<T>(path: string, schema: z.ZodType<T>, ttl = 300000) {
	try {
		const r = await request(path, ttl);
		if (r) return { value: schema.parse(r.raw), at: r.at };
	} catch {
		/* Missing or invalid data stays unavailable. */
	}
}
const solHistory = () =>
	load("coins/solana/market_chart?vs_currency=usd&days=7", history, 600000);
export async function priceAtTransfer(at: number) {
	const series = await solHistory();
	const point = series?.value.prices.findLast(
		([time]) => time <= at && at - time <= 3600000,
	);
	return point && series
		? { at: point[0], usd: point[1], retrieved: series.at }
		: undefined;
}
export async function market() {
	const [current, series, liquidity] = await Promise.all([
		load(
			"simple/price?ids=solana,usd-coin&vs_currencies=usd&include_last_updated_at=true",
			prices,
			60000,
		),
		solHistory(),
		load("onchain/networks/solana/tokens/" + usdc + "/pools", pools),
	]);
	return { current, series, liquidity };
}
