import { check } from "../lib/money.ts";
import {
	passwordHelp,
	passwordPattern,
	validNewPassword,
} from "../lib/password.ts";
import { db, hash, passwordDigest, secret } from "./db.ts";

export async function issueCode(uid: string, password: string) {
	const current = (
		await db.query<{ password: string }>(
			"select password from users where id=$1",
			[uid],
		)
	).rows[0];
	check(current);
	const digest = await passwordDigest(password, current.password.split(":")[0]);
	const code = secret();
	const result = await db.query(
		"update users set recovery_hash=$1 where id=$2 and password=$3 returning id",
		[hash(code), uid, digest],
	);
	check(result.rows.length, "Check your current password.");
	return code;
}

export async function recover(name: string, code: string, password: string) {
	check(validNewPassword(password), passwordHelp);
	const digest = await passwordDigest(password);
	await db.transaction(async (tx) => {
		const result = await tx.query<{ id: string }>(
			"update users set password=$1,recovery_hash=null where name=$2 and recovery_hash=$3 returning id",
			[digest, name.trim().toLowerCase(), hash(code.trim())],
		);
		const user = result.rows[0];
		check(user, "Check your username and recovery code.");
		await tx.query("delete from sessions where uid=$1", [user.id]);
	});
}

export const accountForm = `<section class="account-card"><h1>Account</h1>
<h2>Password recovery</h2><p>Save a one-time code in case you forget your password. A new code replaces the previous one.</p>
<form method="post"><input type="hidden" name="action" value="issue">
<label>Current password<input type="password" autocomplete="current-password" name="password" required maxlength="128"></label>
<button>Create recovery code</button></form></section>`;
export const recoveryForm = `<section class="account-card"><h1>Reset your password</h1>
<p>Use the code you saved from Account. Resetting signs you out on all devices.</p>
<form method="post"><input type="hidden" name="action" value="recover">
<label>Username<input name="name" autocomplete="username" required maxlength="30"></label>
<label>Recovery code<input name="code" type="password" autocomplete="one-time-code" required></label>
<label>New password<input name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="128" pattern="${passwordPattern}" aria-describedby="password-help"><span id="password-help" class="field-error" aria-live="polite">${passwordHelp}</span></label>
<button>Reset password</button></form><p><a href="/login">Back to login</a></p></section>`;
