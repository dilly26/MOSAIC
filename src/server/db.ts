import { PGlite, type Transaction } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { check } from "../lib/money.ts";
export const db = new PGlite(
	process.env.NODE_ENV === "test"
		? "memory://"
		: process.env.NODE_ENV === "development" &&
				process.env.MOSAIC_PREVIEW === "1"
			? "data-preview"
			: "data",
);
for (const file of ["001", "002"])
	await db.exec(readFileSync("migrations/" + file + ".sql", "utf8"));
export const secret = () => randomBytes(32).toString("hex");
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export async function rows<T>(
	tx: Transaction,
	sql: string,
	...args: unknown[]
) {
	return (await tx.query<T>(sql, args)).rows;
}
export type User = { id: string; name: string };
export async function login(name: string, password: string, register: boolean) {
	check(
		/^[a-z][a-z0-9_]{2,29}$/.test(name),
		"Use 3–30 letters, numbers or underscores. Start with a letter.",
	);
	check(
		password.length >= 12 && password.length <= 128,
		"Use 12–128 characters.",
	);
	const user = (
		await db.query<User & { password: string }>(
			"select * from users where name=$1",
			[name],
		)
	).rows[0];
	const [salt, stored] = user?.password.split(":") ?? [secret(), ""];
	const key = await new Promise<Buffer>((resolve, reject) =>
		scrypt(
			password,
			salt,
			64,
			{ N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
			(err, k) => (err ? reject(err) : resolve(k)),
		),
	);
	let id = user?.id;
	if (register) {
		check(!user, "Choose another username.");
		id = (
			await db.query<User>(
				"insert into users(name,password) values($1,$2) returning id",
				[name, salt + ":" + key.toString("hex")],
			)
		).rows[0].id;
	} else
		check(
			user && timingSafeEqual(key, Buffer.from(stored, "hex")),
			"Check your username and password.",
		);
	const token = secret();
	await db.query("insert into sessions(hash,uid) values($1,$2)", [
		hash(token),
		id,
	]);
	return token;
}
