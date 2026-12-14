import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { parse } from "yaml";
const files = execFileSync(
	"git",
	["ls-files", "-co", "--exclude-standard", "-z"],
	{ encoding: "utf8" },
)
	.split("\0")
	.filter(Boolean);
for (const path of files) {
	if (/(^|\/)\.env(?!\.example$)|\.(pem|key|sqlite|log)$/.test(path))
		throw Error(path);
	if (path.endsWith(".png")) continue;
	const s = readFileSync(path, "utf8");
	if (
		/-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{60,}|AKIA[A-Z0-9]{16}|(?:COINGECKO_API_KEY|AUTH_SECRET|MOSAIC_DATA_KEY|MOSAIC_BACKUP_KEY)[ \t]*=[ \t]*(?:["'][^"'\r\n]{10,}["']|[A-Za-z0-9_-]{16,})/.test(
			s,
		)
	)
		throw Error("Review " + path);
	if (path.endsWith(".yml")) parse(s);
	if (path === "README.md")
		for (const [, link] of s.matchAll(/\]\((?!https?:)([^)#]+)\)/g))
			if (!existsSync(link)) throw Error(link);
}
console.log(
	files.length,
	"files checked for common credential patterns, YAML and README links",
);
