import assert from "node:assert/strict";
import { market } from "../src/server/market.ts";
import { holdings, reference } from "../src/server/chain.ts";
const m = await market();
assert.ok(
	m.current?.value.solana && m.current.value["usd-coin"],
	"Spot prices unavailable",
);
assert.ok(m.series?.value.prices.length, "History unavailable");
assert.ok(m.liquidity?.value.data.length, "Pool data unavailable");
console.log(
	"Two assets,",
	m.series.value.prices.length,
	"price observations,",
	m.liquidity.value.data.length,
	"pool records",
);
for (const main of [true, false]) {
	const b = await holdings(reference(), main);
	assert.equal(typeof b.sol, "bigint");
	if (main) assert.equal(typeof b.usd, "bigint");
	console.log(main ? "Mainnet" : "Devnet", "balance query passed");
}
