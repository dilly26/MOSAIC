import { PGlite, type Transaction } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { check } from "../lib/money.ts";
import { fingerprint } from "./storage.ts";
import { passwordHelp, validNewPassword } from "../lib/password.ts";
export const db = new PGlite(
	process.env.NODE_ENV === "test"
		? "memory://"
		: process.env.NODE_ENV === "development" &&
				process.env.MOSAIC_PREVIEW === "1"
			? "data-preview"
			: process.env.NODE_ENV === "development" &&
					process.env.MOSAIC_PREVIEW === "local"
				? "data-local"
				: "data",
);
for (const file of ["001", "002", "003", "004", "005", "006"])
	await db.exec(readFileSync("migrations/" + file + ".sql", "utf8"));
await db.query(
	"insert into storage_key values(true,$1) on conflict do nothing",
	[fingerprint],
);
if (
	!(
		await db.query("select 1 from storage_key where fingerprint=$1", [
			fingerprint,
		])
	).rows.length
) {
	await db.close();
	throw Error("Storage key mismatch. Restore the original key.");
}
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
export async function passwordDigest(password: string, salt = secret()) {
	check(
		password.length >= 12 && password.length <= 128,
		"Use 12–128 characters.",
	);
	const key = await new Promise<Buffer>((resolve, reject) =>
		scrypt(
			password,
			salt,
			64,
			{ N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
			(err, k) => (err ? reject(err) : resolve(k)),
		),
	);
	return `${salt}:${key.toString("hex")}`;
}
export async function login(name: string, password: string, register: boolean) {
	if (register) check(validNewPassword(password), passwordHelp);
	check(
		/^[a-z][a-z0-9_]{2,29}$/.test(name),
		"Use 3–30 letters, numbers or underscores. Start with a letter.",
	);
	const user = (
		await db.query<User & { password: string }>(
			"select id,name,password from users where name=$1",
			[name],
		)
	).rows[0];
	const digest = await passwordDigest(password, user?.password.split(":")[0]);
	let id = user?.id;
	if (register) {
		check(!user, "Choose another username.");
		id = (
			await db.query<User>(
				"insert into users(name,password) values($1,$2) returning id",
				[name, digest],
			)
		).rows[0].id;
	} else
		check(
			user && timingSafeEqual(Buffer.from(digest), Buffer.from(user.password)),
			"Check your username and password.",
		);
	const token = secret();
	const session = await db.query(
		"insert into sessions(hash,uid) select $1,id from users where id=$2 and password=$3 returning uid",
		[hash(token), id, digest],
	);
	check(session.rows.length, "Please log in again.");
	return token;
}
