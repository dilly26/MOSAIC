import {
	createCipheriv,
	createDecipheriv,
	createHash,
	createHmac,
	hkdfSync,
	randomBytes,
} from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

function loadKey() {
	if (process.env.NODE_ENV === "test") return randomBytes(32);
	const value = process.env.MOSAIC_DATA_KEY;
	if (value) {
		if (!/^[a-f0-9]{64}$/i.test(value)) throw Error("Invalid MOSAIC_DATA_KEY");
		return Buffer.from(value, "hex");
	}
	if (process.env.NODE_ENV === "production")
		throw Error("MOSAIC_DATA_KEY required");
	const path = ".mosaic-data.key";
	if (!existsSync(path))
		writeFileSync(path, randomBytes(32), { mode: 0o600, flag: "wx" });
	const key = readFileSync(path);
	if (key.length !== 32) throw Error("Invalid local storage key");
	return key;
}
const key = loadKey();
const receiptKey = hkdfSync(
	"sha256",
	key,
	"MOSAIC",
	"receipt-authentication-v1",
	32,
);
export function receiptMac(context: string, bytes: Buffer) {
	return createHmac("sha256", receiptKey)
		.update(context)
		.update("\0")
		.update(bytes)
		.digest();
}
export const fingerprint = createHash("sha256").update(key).digest("hex");
export function seal(bytes: Buffer, context: string) {
	const nonce = randomBytes(12);
	const cipher = createCipheriv("aes-256-gcm", key, nonce);
	cipher.setAAD(Buffer.from(context));
	const body = Buffer.concat([cipher.update(bytes), cipher.final()]);
	return Buffer.concat([nonce, cipher.getAuthTag(), body]);
}
export function open(bytes: Buffer, context: string) {
	const cipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
	cipher.setAAD(Buffer.from(context));
	cipher.setAuthTag(bytes.subarray(12, 28));
	return Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]);
}
export const encode = (text: string, context: string) =>
	seal(Buffer.from(text), context).toString("base64");
export const decode = (text: string, context: string) =>
	open(Buffer.from(text, "base64"), context).toString("utf8");
