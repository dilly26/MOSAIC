if (process.env.NODE_ENV === "production")
	throw Error("Use npm start for production.");
process.env.NODE_ENV = "development";
process.env.APP_URL = "http://127.0.0.1:3003";
process.env.MOSAIC_PREVIEW = "local";
await import("./dev.mjs");
