const url = new URL(process.env.APP_URL || "http://localhost:3000");
if (
	process.env.NODE_ENV === "production" ||
	url.protocol !== "http:" ||
	!["localhost", "127.0.0.1"].includes(url.hostname) ||
	url.href !== url.origin + "/"
) {
	throw new Error(
		"Use a local HTTP origin for development, such as http://localhost:3000",
	);
}

// Check the existing listener before importing the persistent database.
const current = await fetch(url, {
	redirect: "manual",
	signal: AbortSignal.timeout(3000),
}).catch((error) => {
	if (error.cause?.code === "ECONNREFUSED") return null;
	throw error;
});
if (current) {
	if (
		!current.ok ||
		!/<title(?:\s[^>]*)?>MOSAIC · Shared money<\/title>/.test(
			await current.text(),
		)
	) {
		throw new Error(`Another service is using ${url.origin}`);
	}
	console.log(`MOSAIC is already running. Open ${url.origin}`);
} else {
	await import("./build.mjs");
	await import("../src/server/main.ts");
}
