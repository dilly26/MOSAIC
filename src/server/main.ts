import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { ZodError } from "zod";
import { check, InputError } from "../lib/money.ts";
import { db, login, hash, type User } from "./db.ts";
import { act, list, workspace } from "./groups.ts";
import { page, home, group, tabs, h } from "./ui.ts";
import { filteredCsv } from "./activity.ts";
import { receipt } from "./receipt.ts";
import { unsigned } from "./send.ts";
import { latest, locatePayment, holdings } from "./chain.ts";
import { decimal } from "../lib/money.ts";
check(
	["production", "development", "test"].includes(
		process.env.NODE_ENV || "development",
	),
);
const prod = process.env.NODE_ENV === "production";
const url = new URL(process.env.APP_URL || "http://localhost:3000");
check(!prod || url.protocol === "https:");
check(url.href === url.origin + "/");
const sessionKey =
	process.env.NODE_ENV === "development" && process.env.MOSAIC_PREVIEW === "1"
		? "workspace_sid"
		: "sid";
const rates = new Map<string, number>();
setInterval(() => rates.clear(), 60000).unref();
function rate(key: string, max: number) {
	const n = (rates.get(key) || 0) + 1;
	rates.set(key, n);
	check(n <= max, "Too many attempts. Wait a minute.");
}
const assets = new Map([
	["/app.js", "text/javascript"],
	["/tiles.js", "text/javascript"],
	["/style.css", "text/css"],
	["/mark.svg", "image/svg+xml"],
]);
const publicPages = new Map([
	["/", "index.html"],
	["/login", "login.html"],
	["/register", "register.html"],
	["/how-it-works", "how-it-works.html"],
]);
const nextAsset =
	/^\/_next\/static\/(?:[a-zA-Z0-9_-]+\/)+[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:js|css)$/;
const server = createServer(async (req, res) => {
	const send = (body: string | Buffer, type = "text/html", code = 200) => {
		res.writeHead(code, { "Content-Type": type + "; charset=utf-8" });
		res.end(body);
	};
	const go = (location: string) => {
		res.writeHead(303, { location });
		res.end();
	};
	res.setHeader(
		"Content-Security-Policy",
		"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:",
	);
	res.setHeader("X-Content-Type-Options", "nosniff");
	res.setHeader("X-Robots-Tag", "noindex, nofollow");
	res.setHeader("Referrer-Policy", "same-origin");
	res.setHeader("Cache-Control", "no-store");
	if (prod) res.setHeader("Strict-Transport-Security", "max-age=31536000");
	try {
		const { pathname: path, searchParams: query } = new URL(
			req.url || "/",
			url,
		);
		const intent = tabs.find((t) => t === query.get("tab"));
		const suffix = intent ? "?tab=" + intent : "";
		if (assets.has(path))
			return send(
				readFileSync((path === "/mark.svg" ? "public" : "dist") + path),
				assets.get(path),
			);
		if (req.method === "GET" && nextAsset.test(path)) {
			try {
				const asset = readFileSync("web/out" + path);
				return send(
					asset,
					path.endsWith(".css") ? "text/css" : "text/javascript",
				);
			} catch {
				return send("Asset not found", "text/plain", 404);
			}
		}
		if (path === "/health") {
			await db.query("select 1 from events limit 1");
			return send('{"ok":true}', "application/json");
		}
		const ip = req.socket.remoteAddress || "local";
		rate(ip, 240);
		const token = hash(
			req.headers.cookie
				?.split(/;\s*/)
				.find((part) => part.startsWith(sessionKey + "="))
				?.slice(sessionKey.length + 1) || "",
		);
		const user = (
			await db.query<User>(
				"select id,name from sessions join users on uid=id where hash=$1 and expires>now()",
				[token],
			)
		).rows[0];
		const [, base, gid, tab = "Overview"] = path.split("/");
		if (req.method === "POST") {
			const type = req.headers["content-type"] || "";
			const multipart =
				type.startsWith("multipart/form-data;") && user && tab === "Expenses";
			check(
				req.headers.origin === url.origin &&
					(multipart || type === "application/x-www-form-urlencoded"),
				"Invalid form origin.",
			);
			const chunks: Buffer[] = [];
			let size = 0;
			for await (const chunk of req) {
				size += chunk.length;
				check(size <= (multipart ? 2020000 : 16384), "Form too large.");
				chunks.push(chunk);
			}
			const data = await new Response(Buffer.concat(chunks), {
				headers: { "Content-Type": type },
			}).formData();
			const p: Record<string, string> = Object.create(null);
			for (const [k, v] of data)
				if (typeof v === "string") {
					check(v.length <= 500);
					p[k] = v;
				}
			const file = data.get("receipt");
			let image: Buffer | undefined;
			if (multipart && file instanceof File && file.size) {
				rate("upload" + user.id, 8);
				const w = await db.transaction((tx) => workspace(tx, user.id, gid));
				check(p.action === "expense" && !w.g.archived && w.g.role !== "Viewer");
				image = await receipt(file);
			}
			p.gid = gid;
			const cookie =
				"; Path=/; HttpOnly; SameSite=Lax" +
				(url.protocol === "https:" ? "; Secure" : "");
			if (p.action === "login" || p.action === "register") {
				rate("auth" + ip, 15);
				const session = await login(
					(p.name || "").trim().toLowerCase(),
					p.password || "",
					p.action === "register",
				);
				res.setHeader(
					"Set-Cookie",
					sessionKey + "=" + session + cookie + "; Max-Age=604800",
				);
				return go(intent ? "/workspace" + suffix : "/");
			}
			check(user, "Please sign in.");
			if (p.action === "logout") {
				await db.query("delete from sessions where hash=$1", [token]);
				res.setHeader("Set-Cookie", sessionKey + "=" + cookie + "; Max-Age=0");
				return go("/");
			}
			let verdict: string | undefined;
			if (p.action === "verify") {
				rate("rpc" + user.id, 10);
				const w = await db.transaction((tx) => workspace(tx, user.id, gid));
				const e = w.events.find(
					(x) => x.id === p.id && x.kind === "SOL request",
				);
				check(e && w.g.role !== "Viewer" && !w.g.archived);
				try {
					check(
						!w.events.some((x) => x.parent === e.id && x.signature),
						"Already confirmed.",
					);
					const result = await locatePayment(e, p.signature?.trim() || "");
					verdict = result.verdict;
					p.signature = result.signature;
				} catch {
					throw new InputError(
						"Could not verify this transfer. Check your wallet history and retry.",
					);
				}
			}
			const result = await db.transaction((tx) =>
				act(tx, user.id, p, verdict, image),
			);
			const dest = "/g/" + result.gid;
			if (result.code)
				return send(
					page(
						'<h1>Invitation ready</h1><p>Share this code privately. It works once within 24 hours.</p><code id="invite">' +
							h(result.code) +
							'</code><p><a href="' +
							dest +
							'/Settings">Back to settings</a></p>',
						user,
					),
				);
			return go(
				dest +
					"/" +
					(path === "/workspace" && intent
						? intent
						: tabs.includes(tab)
							? tab
							: "Overview") +
					(tab === "Activity" && query.size ? "?" + query.toString() : ""),
			);
		}
		check(req.method === "GET");
		if (path === "/workspace") {
			check(intent, "Choose a group activity.");
			if (!user) return go("/login" + suffix);
			const groups = await db.transaction((tx) => list(tx, user.id));
			if (groups.length === 1) return go("/g/" + groups[0].id + "/" + intent);
			return send(page(home(groups, intent), user));
		}
		if (!user && intent && (path === "/login" || path === "/register")) {
			const html = readFileSync("web/out/" + publicPages.get(path), "utf8");
			return send(
				html.replace(
					/(action|href)="(\/login|\/register)"/g,
					(_, attr, route) => attr + '="' + route + suffix + '"',
				),
			);
		}
		const publicPage = publicPages.get(path);
		if (publicPage && (!user || path === "/how-it-works"))
			return send(readFileSync("web/out/" + publicPage));
		if (!user) {
			if (base === "g") return go("/login");
			return send(readFileSync("web/out/404.html"), "text/html", 404);
		}
		if (path === "/login" || path === "/register") return go("/");
		if (path === "/")
			return send(
				page(home(await db.transaction((tx) => list(tx, user.id))), user),
			);
		if (base === "balance") {
			rate("balance" + user.id, 10);
			const b = await holdings(gid, false);
			return send(
				decimal(b.sol, 9) + " SOL · Devnet · " + b.at.toISOString(),
				"text/plain",
			);
		}
		check(base === "g" && gid);
		const w = await db.transaction((tx) => workspace(tx, user.id, gid));
		if (tab === "receipt") {
			const id = path.split("/")[4];
			const record = (
				await db.query<{ image: Uint8Array }>(
					"select image from receipts where gid=$1 and event=$2",
					[gid, id],
				)
			).rows[0];
			check(record);
			return send(Buffer.from(record.image), "image/jpeg");
		}
		if (tab === "prepare") {
			rate("prepare" + user.id, 8);
			const [id, sender] = path.split("/").slice(4);
			const e = w.events.find((e) => e.id === id && e.kind === "SOL request");
			check(
				e &&
					!w.g.archived &&
					w.g.role !== "Viewer" &&
					!w.events.some((x) => x.parent === id && x.signature),
			);
			const block = await latest();
			return send(
				unsigned(e, sender, block.blockhash, block.lastValidBlockHeight),
				"application/octet-stream",
			);
		}
		if (tab === "export") {
			res.setHeader("Content-Disposition", 'attachment; filename="mosaic.csv"');
			return send(filteredCsv(w, query), "text/csv");
		}
		check(tabs.includes(tab));
		return send(page(await group(w, user.id, tab, query), user));
	} catch (err) {
		const message =
			err instanceof InputError
				? err.message
				: err instanceof ZodError
					? "Check the form fields."
					: "Request unavailable. Please try again.";
		send(
			page(
				"<h1>Could not continue</h1><p role=alert>" +
					h(message) +
					'</p><a href="/">Return home</a>',
			),
			"text/html",
			err instanceof InputError || err instanceof ZodError ? 400 : 500,
		);
	}
});
server.requestTimeout = 15000;
server.listen(
	prod ? 3000 : Number(url.port || 80),
	prod ? "0.0.0.0" : "127.0.0.1",
	() => console.log(`MOSAIC ready. Open ${url.origin}`),
);
for (const signal of ["SIGTERM", "SIGINT"])
	process.once(signal, () => server.close(() => void db.close()));
