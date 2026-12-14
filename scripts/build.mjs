import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
await build({
	entryPoints: ["src/client/scanner.ts"],
	footer: {
		js: `/* jsQR 1.4.0 (bundled and minified)\n${readFileSync("node_modules/jsqr/LICENSE", "utf8")}\n*/`,
	},
	bundle: true,
	minify: true,
	outdir: "dist",
	format: "esm",
	target: "es2022",
});
await build({
	entryPoints: [
		"src/client/app.ts",
		"src/client/tiles.ts",
		"src/client/style.css",
	],
	bundle: true,
	splitting: true,
	minify: true,
	outdir: "dist",
	format: "esm",
	target: "es2022",
});

execFileSync(
	process.execPath,
	["node_modules/next/dist/bin/next", "build", "web", "--webpack"],
	{
		env: {
			...process.env,
			NODE_ENV: "production",
			NEXT_TELEMETRY_DISABLED: "1",
		},
		stdio: "inherit",
	},
);
