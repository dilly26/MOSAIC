if (process.env.NODE_ENV === "production")
	throw Error("Use npm start for production.");
process.env.NODE_ENV = "development";
process.env.APP_URL = "http://127.0.0.1:3002";
process.env.MOSAIC_PREVIEW = "1";
await import("./dev.mjs");
