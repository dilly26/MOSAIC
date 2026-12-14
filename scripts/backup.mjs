import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import {
	lstatSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	realpathSync,
	writeFileSync,
} from "node:fs";
import {
	basename,
	dirname,
	isAbsolute,
	join,
	relative,
	resolve,
} from "node:path";

// Small, offline PGlite volumes only. Authenticate the complete archive before
// writing any restored data. Directories have a null size, including empty ones.
const limit = 256 * 1024 * 1024;
const magic = Buffer.from("MOSAIC01");
const algorithm = "aes-256-gcm";
const privateFile = { mode: 0o600, flag: "wx" };

function requireSafe(condition) {
	if (!condition) throw Error("Invalid backup input");
}

function validateName(name) {
	requireSafe(
		/^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,254}$/.test(name) &&
			!name.endsWith(".") &&
			!/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(name),
	);
}

function inventory(root) {
	const records = [];
	let total = 0;
	function walk(prefix) {
		for (const name of readdirSync(join(root, prefix)).sort()) {
			validateName(name);
			const path = prefix ? `${prefix}/${name}` : name;
			requireSafe(path !== "postmaster.pid");
			const info = lstatSync(join(root, path));
			const directory = info.isDirectory();
			requireSafe(directory || (info.isFile() && info.nlink === 1));
			total += directory ? 0 : info.size;
			requireSafe(total <= limit && records.length < 50000);
			records.push([path, directory ? null : info.size, info.mtimeMs]);
			if (directory) walk(path);
		}
	}
	walk("");
	for (const required of ["PG_VERSION", "global/pg_control"])
		requireSafe(records.some(([path, size]) => path === required && size > 0));
	return JSON.stringify(records);
}

function backup(root, target, key) {
	requireSafe(lstatSync(root).isDirectory());
	const outside = relative(realpathSync(root), realpathSync(dirname(target)));
	requireSafe(isAbsolute(outside) || /^\.\.([\\/]|$)/.test(outside));
	const manifest = inventory(root);
	const iv = randomBytes(12);
	const cipher = createCipheriv(algorithm, key, iv);
	cipher.setAAD(magic);
	const parts = [magic, iv, cipher.update(`${manifest}\n`)];
	for (const [path, size] of JSON.parse(manifest)) {
		if (size === null) continue;
		const bytes = readFileSync(join(root, path));
		requireSafe(bytes.length === size);
		parts.push(cipher.update(bytes));
	}
	requireSafe(inventory(root) === manifest);
	parts.push(cipher.final(), cipher.getAuthTag());
	requireSafe(parts.reduce((n, part) => n + part.length, 0) <= limit);
	writeFileSync(target, Buffer.concat(parts), privateFile);
}

function restore(source, target, key) {
	const info = lstatSync(source);
	requireSafe(info.isFile() && info.size <= limit && info.size > 36);
	const archive = readFileSync(source);
	requireSafe(archive.subarray(0, 8).equals(magic));
	const decipher = createDecipheriv(algorithm, key, archive.subarray(8, 20));
	decipher.setAAD(magic);
	decipher.setAuthTag(archive.subarray(-16));
	const bytes = decipher.update(archive.subarray(20, -16));
	decipher.final();
	let offset = bytes.indexOf(10) + 1;
	requireSafe(offset > 1);
	const records = JSON.parse(bytes.toString("utf8", 0, offset - 1));
	const paths = new Set();
	for (const [path, size] of records) {
		for (const part of path.split("/")) validateName(part);
		requireSafe(!paths.has(path.toLowerCase()));
		paths.add(path.toLowerCase());
		requireSafe(size === null || (Number.isSafeInteger(size) && size >= 0));
	}
	requireSafe(
		records.reduce((n, [, size]) => n + (size ?? 0), offset) === bytes.length,
	);
	mkdirSync(target, { mode: 0o700 });
	for (const [path, size] of records) {
		const file = join(target, path);
		if (size === null) mkdirSync(file, { mode: 0o700 });
		else {
			writeFileSync(file, bytes.subarray(offset, offset + size), privateFile);
			offset += size;
		}
	}
}

try {
	const [command, source, target, ...extra] = process.argv.slice(2);
	requireSafe(
		(command === "backup" || command === "restore") &&
			source &&
			target &&
			!extra.length,
	);
	validateName(basename(target));
	const hex = process.env.MOSAIC_BACKUP_KEY;
	requireSafe(/^[a-f0-9]{64}$/i.test(hex ?? ""));
	const key = Buffer.from(hex, "hex");
	(command === "backup" ? backup : restore)(
		resolve(source),
		resolve(target),
		key,
	);
	console.log(command === "backup" ? "Backup encrypted." : "Backup restored.");
} catch {
	console.error(
		"Operation failed. Check the key, stopped database, archive and unused destination. See docs/deployment.md.",
	);
	process.exitCode = 1;
}
