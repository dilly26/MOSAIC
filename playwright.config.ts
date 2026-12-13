import { defineConfig } from "@playwright/test";
export default defineConfig({
	testDir: "tests/e2e",
	timeout: 90000,
	use: {
		baseURL: "http://127.0.0.1:3197",
		channel: process.platform === "win32" ? "chrome" : undefined,
	},
	webServer: {
		command: "npm run dev",
		env: {
			APP_URL: "http://127.0.0.1:3197",
			NODE_ENV: "test",
			COINGECKO_API_KEY: "",
		},
		url: "http://127.0.0.1:3197/health",
	},
});
