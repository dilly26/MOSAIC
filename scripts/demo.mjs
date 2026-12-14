import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { units } from "../src/lib/money.ts";

const origin = "http://127.0.0.1:3003";
const file = new URL("../.env.demo", import.meta.url);
const suffix = randomBytes(5).toString("hex");
const accounts = ["owner", "member"].map((role) => ({
	name: "demo_" + role + "_" + suffix,
	password: randomBytes(24).toString("base64url") + "Aa!",
}));

async function request(path, cookie = "", data, expected = data ? 303 : 200) {
	const response = await fetch(origin + path, {
		redirect: "manual",
		signal: AbortSignal.timeout(20000),
		method: data ? "POST" : "GET",
		headers: {
			cookie,
			origin,
			"Content-Type": "application/x-www-form-urlencoded",
		},
		body: data && new URLSearchParams(data),
	});
	if (response.status !== expected)
		throw Error(
			"Unexpected HTTP " +
				response.status +
				" during " +
				(data?.action ?? "page load"),
		);
	return {
		html: await response.text(),
		location: response.headers.get("location"),
		cookie: response.headers.get("set-cookie")?.split(";")[0],
	};
}

function capture(html, pattern) {
	const value = pattern.exec(html)?.[1];
	if (!value)
		throw Error("Unexpected local form. Check the demo group before retrying.");
	return value;
}

async function setup() {
	const goal = process.argv[2] ?? "";
	if (goal) units(goal);
	if (
		process.env.NODE_ENV === "production" ||
		(await request("/health")).html !== '{"ok":true}' ||
		!(await request("/how-it-works")).html.includes("MOSAIC")
	)
		throw Error("Start the local MOSAIC app first.");
	writeFileSync(
		file,
		accounts
			.map(({ name, password }, i) => {
				const key = i ? "MEMBER" : "OWNER";
				return (
					key +
					"_USERNAME=" +
					name +
					"\n" +
					key +
					"_PASSWORD=" +
					password +
					"\n"
				);
			})
			.join("\n"),
		{ flag: "wx", mode: 0o600 },
	);
	const sessions = [];
	try {
		for (const account of accounts) {
			const { cookie } = await request("/register", "", {
				action: "register",
				...account,
			});
			if (!cookie?.startsWith("local_sid="))
				throw Error("Expected local workspace on port 3003.");
			sessions.push(cookie);
		}
		const [owner, member] = sessions;
		const created = await request("/", owner, {
			action: "create",
			name: "DEMO - Shared trip (sample records)",
			currency: "USD",
			goal,
		});
		const base = capture(created.location, /^(\/g\/[a-f0-9-]{36}\/)Overview$/);
		const invitation = await request(
			base + "Settings",
			owner,
			{ action: "invite", role: "Member" },
			200,
		);
		const code = capture(invitation.html, /<code id="invite">([a-f0-9]+)</);
		await request("/", member, { action: "join", code });
		const tab = base + "Contributions";
		for (const [note, amount] of [
			["Hotel deposit", "300"],
			["Train tickets", "150"],
			["Meals", "75"],
		]) {
			await request(tab, owner, {
				action: "request",
				note: "Demo - " + note,
				amount,
				hours: "720",
			});
			if (amount === "75") break;
			const id = capture(
				(await request(tab, member)).html,
				/name="action" value="report"><input type=hidden name="id" value="([a-f0-9-]+)"/,
			);
			await request(tab, member, { action: "report", id, method: "Bank" });
			if (amount === "300") {
				const report = capture(
					(await request(tab, owner)).html,
					/name="action" value="approve"><input type=hidden name="id" value="([a-f0-9-]+)"/,
				);
				await request(tab, owner, { action: "approve", id: report });
			}
		}
		const expenses = base + "Expenses";
		const html = (await request(expenses, owner)).html;
		const ids = [...html.matchAll(/name="use([a-f0-9-]{36})" checked>/g)].map(
			(match) => match[1],
		);
		if (ids.length !== 2) throw Error("Expected two demo participants.");
		const [a, b] = ids;
		for (const [mode, category, amount, x, y] of [
			["equal", "Food", "48", "", ""],
			["fixed", "Transport", "36", "16", "20"],
			["percent", "Tickets", "80", "60", "40"],
		]) {
			await request(expenses, mode === "fixed" ? member : owner, {
				action: "expense",
				mode,
				category,
				note: "Demo - " + category,
				amount,
				date: new Date().toISOString().slice(0, 10),
				["use" + a]: "on",
				["use" + b]: "on",
				[a]: x,
				[b]: y,
			});
		}
		console.log(
			"Demo group created. Open .env.demo privately and log in at " +
				origin +
				"/login",
		);
	} finally {
		for (const cookie of sessions)
			await request("/", cookie, { action: "logout" });
	}
}
setup().catch((error) => {
	console.error(
		error.code === "EEXIST"
			? "Existing .env.demo preserved. Use those logins to check the group."
			: error.message,
	);
	process.exitCode = 1;
});
