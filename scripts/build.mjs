import { execFileSync } from "node:child_process";
import { build } from "esbuild";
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
			NEXT_PUBLIC_WORKSPACE_ORIGIN:
				process.env.MOSAIC_PREVIEW === "1" &&
				process.env.NODE_ENV === "development"
					? "http://127.0.0.1:3002"
					: "",
		},
		stdio: "inherit",
	},
);
