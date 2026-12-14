import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import QRCode from "qrcode";
test("private group from invitation through export", async ({
	page,
	browser,
}, info) => {
	const other = await browser.newPage({
		baseURL: "http://127.0.0.1:3197",
		viewport: { width: 360, height: 800 },
	});
	const btn = (p: Page, name: string) =>
		p.getByRole("button", { name, exact: true }).click();
	const nav = (p: Page, name: string) =>
		p.getByRole("link", { name, exact: true }).click();
	const fill = (p: Page, name: string, v: string) =>
		p
			.locator('input[name="' + name + '"]')
			.first()
			.fill(v);
	const password = `${randomUUID()}Aa!`;
	const sizes = [
		[360, 800],
		[390, 844],
		[768, 1024],
		[1024, 768],
		[1440, 900],
		[1920, 1080],
	];
	async function inspect(label: string) {
		for (const [width, height] of sizes) {
			await page.setViewportSize({ width, height });
			await expect
				.poll(() =>
					page.evaluate(
						() => document.documentElement.scrollWidth <= innerWidth,
					),
				)
				.toBe(true);
			if (width === 360 || width === 1440)
				await page.screenshot({
					path: info.outputPath(label + width + ".png"),
					fullPage: true,
				});
		}
		const violations = (await new AxeBuilder({ page }).analyze()).violations;
		expect.soft(violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
	}
	await page.goto("/");
	await expect(page.locator(".tile")).toHaveCount(25);
	await expect(
		page.getByText("Save for a goal, split a bill and track payments."),
	).toBeVisible();
	await expect(
		page.locator("header").getByRole("link", { name: "Log in" }),
	).toHaveAttribute("href", "/login");
	await expect(page.locator("footer")).toHaveText(/^© \d{4} MOSAIC$/);
	await page.setViewportSize({ width: 1440, height: 900 });
	const sculpture = page.locator(".intro-visual");
	const motionState = await sculpture.evaluate((stage) => {
		const animations = stage.getAnimations({ subtree: true });
		const cubes = Array.from(stage.querySelectorAll(".cube"));
		const world = stage.querySelector(".world");
		if (!world) throw Error("Missing sculpture");
		function seek(time: number) {
			for (const animation of animations) animation.currentTime = time;
		}
		const matrix = (element: Element) => {
			const transform = getComputedStyle(element).transform;
			return new DOMMatrixReadOnly(
				transform === "none" ? undefined : transform,
			);
		};
		const end = Math.max(
			...animations.map((a) =>
				Number(a.effect?.getComputedTiming().endTime ?? 0),
			),
		);
		for (const animation of animations) animation.pause();
		seek(560);
		const forward = matrix(world).m43;
		seek(2000);
		const backward = matrix(world).m43;
		const separated = cubes.filter((cube) => {
			const m = matrix(cube);
			return Math.hypot(m.m41, m.m42, m.m43) > 20;
		}).length;
		const distorted = cubes.filter((cube) => {
			const m = matrix(cube);
			return Math.abs(Math.hypot(m.m11, m.m12, m.m13) - 1) > 0.2;
		}).length;
		seek(3900);
		const rejoined = cubes.every((cube) => matrix(cube).isIdentity);
		seek(2000);
		return { forward, backward, separated, distorted, rejoined, end };
	});
	expect(motionState.end).toBeLessThan(5000);
	expect(motionState.forward).toBeGreaterThan(80);
	expect(motionState.backward).toBeLessThan(-100);
	expect(motionState.separated).toBeGreaterThan(20);
	expect(motionState.distorted).toBe(25);
	expect(motionState.rejoined).toBe(true);
	await page.screenshot({
		path: info.outputPath("burst1440.png"),
		fullPage: true,
	});
	await sculpture.evaluate((stage) => {
		for (const animation of stage.getAnimations({ subtree: true }))
			animation.play();
	});
	await expect(sculpture.locator("button, [role=button]")).toHaveCount(0);
	await expect
		.poll(() =>
			sculpture.evaluate(
				(stage) => stage.getAnimations({ subtree: true }).length,
			),
		)
		.toBe(0);
	await inspect("home");
	await page.emulateMedia({ reducedMotion: "reduce" });
	await expect(page.locator(".cube").first()).toHaveCSS(
		"animation-name",
		"none",
	);
	await page.getByRole("link", { name: "See how it works" }).click();
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await expect(page).toHaveURL(/how-it-works$/);
	await expect(
		page.getByRole("heading", { name: "Check the treasury" }),
	).toBeVisible();
	await inspect("tour");
	await nav(page, "Open contributions");
	await expect(page).toHaveURL(/login\?tab=Contributions$/);
	await page.locator('header a[href^="/register"]').click();
	await expect(page.locator('form[method="post"]')).toHaveAttribute(
		"action",
		"/register?tab=Contributions",
	);
	await page.goto("/how-it-works");
	await page.locator("header").getByRole("link", { name: "Sign up" }).click();
	await expect(
		page.getByRole("heading", { name: "Create your account" }),
	).toBeVisible();
	await inspect("register");
	await page.locator("header").getByRole("link", { name: "Log in" }).click();
	await expect(
		page.getByRole("heading", { name: "Welcome back" }),
	).toBeVisible();
	await expect(
		page.getByRole("link", { name: "Forgot password?" }),
	).toHaveAttribute("href", "/recover");
	await inspect("login");
	for (const [p, name] of [
		[page, "testowner"],
		[other, "testmember"],
	] as const) {
		if (p === page) {
			await p.goto("/how-it-works");
			await nav(p, "View group progress");
			await p.locator("header").getByRole("link", { name: "Sign up" }).click();
		} else await p.goto("/register");
		await fill(p, "name", name);
		await fill(p, "password", password);
		await btn(p, "Create account");
		await expect(p.getByText("New group")).toBeVisible();
	}
	await expect(page).toHaveURL(/workspace\?tab=Overview$/);
	await fill(page, "name", "Demo · Test household");
	await expect(page.locator("[name=goal]")).toHaveValue("");
	await btn(page, "Create group");
	const url = page.url();
	await expect(page.getByText("Received", { exact: true })).toBeVisible();
	await expect(page.getByText("Paid", { exact: true })).toBeVisible();
	await expect(page.locator(".hero progress")).toHaveCount(0);
	await expect(page.getByText("Set savings goal")).toBeVisible();
	expect((await other.request.get(url)).status()).toBe(400);
	await page.goto("/how-it-works");
	await nav(page, "Open group settings");
	await expect(page).toHaveURL(/Settings$/);
	await fill(page, "goal", "275.75");
	await btn(page, "Save changes");
	await nav(page, "Overview");
	await expect(page.getByText(/of USD 275.75/)).toBeVisible();
	await nav(page, "Edit savings goal");
	await expect(page.locator("[name=goal]")).toHaveValue("275.75");
	await fill(page, "goal", "");
	await btn(page, "Save changes");
	await nav(page, "Overview");
	await expect(page.locator(".hero")).not.toContainText("275.75");
	await expect(page.locator(".hero progress")).toHaveCount(0);
	await nav(page, "Set savings goal");
	await page.getByText("Group wallet (optional)").click();
	const address = "So11111111111111111111111111111111111111112";
	const scanImage = async (value: string) => {
		await page.locator("dialog input[type=file]").setInputFiles({
			name: "fixture.png",
			mimeType: "image/png",
			buffer: await QRCode.toBuffer(value),
		});
	};
	await btn(page, "Scan address QR");
	await scanImage("https://example.invalid");
	await expect(page.getByText(/Scan a public Solana/)).toBeVisible();
	await scanImage(address);
	await expect(page.locator("[name=wallet]")).toHaveValue("");
	await btn(page, "Use address");
	await expect(page.locator("[name=wallet]")).toHaveValue(address);
	await fill(page, "wallet", "");
	await btn(page, "Create invitation");
	await fill(
		other,
		"code",
		(await page.locator("#invite").textContent()) || "",
	);
	await btn(other, "Join group");
	await page.goto(url);
	await expect(page.locator("header")).not.toContainText("testowner");
	await nav(page, "Contributions");
	await fill(page, "amount", "25");
	await fill(page, "note", "Rent");
	await btn(page, "Create request");
	await nav(other, "Contributions");
	await btn(other, "Report payment");
	await page.reload();
	await btn(page, "Approve");
	await nav(page, "Overview");
	await expect(page.getByText("USD 25.00").first()).toBeVisible();
	await inspect("overview");
	await nav(page, "Expenses");
	await expect(page.locator(".expense-summary")).toContainText("USD 0.00");
	await expect(page.locator("[data-split-preview]")).toBeEmpty();
	await expect(page.getByText("Pending payments")).toHaveCount(0);
	await fill(page, "note", "Meal");
	await fill(page, "amount", "10.01");
	await expect(page.locator("[data-split-preview]")).toContainText("USD 5.01");
	await fill(page, "category", "Food");
	await expect(page.locator("[name=receipt]")).toHaveCount(0);
	await btn(page, "Save expense");
	await expect(page.getByText("Pending payments")).toBeVisible();
	await inspect("expenses");
	await page.getByText(/Payment 1 · USD/).click();
	await btn(page, "Record as paid");
	await expect(page.getByText("Pending payments")).toHaveCount(0);
	await expect(page.locator(".expense-summary")).toContainText("USD 10.01");
	await expect(page.locator("main")).not.toContainText(/settled/i);
	await inspect("expense-summary");
	await nav(page, "View expenses");
	await expect(page).toHaveURL(/Activity\?type=Expense$/);
	await expect(page.locator("article")).toHaveCount(1);
	await nav(page, "Expenses");
	for (const [mode, a, b] of [
		["fixed", "3", "7"],
		["percent", "30", "70"],
	]) {
		await fill(page, "note", mode + " meal");
		await fill(page, "amount", "10");
		await fill(page, "category", "Food");
		await page.locator("select[name=mode]").selectOption(mode);
		await page.locator("[data-share]").first().fill(a);
		await page.locator("[data-share]").last().fill(b);
		await btn(page, "Save expense");
		await page.getByText(/Payment 1 · USD/).click();
		await btn(page, "Record as paid");
	}
	await page.emulateMedia({ reducedMotion: "reduce" });
	await nav(page, "Overview");
	await expect(page.locator(".world")).toHaveCSS("animation-name", "none");
	await page.goto("/how-it-works");
	await nav(page, "Try a test payment");
	await expect(page.locator("input[name=recipient]")).toBeFocused();
	await expect(
		page.getByRole("button", { name: "Create request", exact: true }),
	).toBeHidden();
	const sol = page.locator("form:has(input[name=recipient])");
	await btn(page, "Scan address QR");
	await scanImage(`solana:${address}`);
	await btn(page, "Use address");
	await expect(sol.locator("[name=recipient]")).toHaveValue(address);
	await sol.locator("[name=amount]").fill("0.001");
	await sol.locator("[name=note]").fill("Demo verification");
	await page.clock.install();
	await btn(page, "Create test request");
	await expect(page.locator(".qr")).toBeVisible();
	await expect(page.locator("input[name=recipient]")).toBeHidden();
	await expect(page).toHaveURL(/\/Contributions$/);
	await inspect("payments");
	const uri = await page.locator("[data-transfer] a").getAttribute("href");
	if (!uri) throw Error("Missing request URI");
	await nav(other, "Contributions");
	await btn(other, "Scan payment QR");
	await other.evaluate(() => {
		Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
			configurable: true,
			value: async () => {
				throw new DOMException("Denied", "NotAllowedError");
			},
		});
	});
	await btn(other, "Use camera");
	await expect(other.getByText(/Camera unavailable/)).toBeVisible();
	await other.locator("dialog input[type=file]").setInputFiles({
		name: "request.png",
		mimeType: "image/png",
		buffer: await QRCode.toBuffer(uri),
	});
	await expect(other.locator("dialog code")).toHaveText(address);
	expect(
		await other
			.locator("dialog")
			.evaluate((d) => d.scrollWidth <= d.clientWidth),
	).toBe(true);
	await other.screenshot({ path: info.outputPath("qr-review360.png") });
	await btn(other, "Review payment");
	await btn(page, "Scan payment QR");
	await scanImage(uri.replace("amount=0.001", "amount=0.002"));
	await expect(page.getByText(/No matching open payment/)).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Review payment" }),
	).toBeHidden();
	const png = await page.locator(".qr").getAttribute("src");
	await page.locator("dialog input[type=file]").setInputFiles({
		name: "request.png",
		mimeType: "image/png",
		buffer: Buffer.from(png?.split(",")[1] || "", "base64"),
	});
	await expect(page.locator("dialog code")).toHaveText(address);
	await expect(page.locator("dialog")).toContainText("0.001000000 SOL");
	await btn(page, "Review payment");
	await expect(page.locator("dialog")).toHaveCount(0);
	await expect(page.locator("input[name=signature]")).toHaveValue("");
	await page.evaluate(() => {
		const qr = document.querySelector<HTMLImageElement>(".qr");
		if (!qr) throw Error("Missing QR");
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = qr.naturalWidth;
		const ctx = canvas.getContext("2d");
		Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
			configurable: true,
			value: async () => {
				const stream = canvas.captureStream(10);
				window.setTimeout(() => ctx?.drawImage(qr, 0, 0), 60);
				const timer = window.setInterval(() => {
					document.body.dataset.camera = stream.getVideoTracks()[0].readyState;
					if (document.body.dataset.camera === "ended")
						window.clearInterval(timer);
				}, 100);
				return stream;
			},
		});
	});
	await btn(page, "Scan payment QR");
	await btn(page, "Use camera");
	await expect(
		page.getByRole("button", { name: "Review payment" }),
	).toBeVisible();
	await expect(page.locator("body")).toHaveAttribute("data-camera", "ended");
	await btn(page, "Cancel");
	await page.route("**/balance/*", (route) => route.abort());
	await page.evaluate(() => {
		const feature = "solana:signAndSendTransaction";
		const makeWallet = (name: string, address: string) => ({
			name,
			chains: ["solana:devnet"],
			accounts: [{ address, chains: ["solana:devnet"], features: [feature] }],
			features: {
				"standard:connect": { connect: async () => {} },
				"standard:disconnect": { disconnect: async () => {} },
				"standard:events": {
					on: (_: string, change: () => void) => {
						window.addEventListener("fixture-change", change);
						return () => window.removeEventListener("fixture-change", change);
					},
				},
				[feature]: {
					signAndSendTransaction: async () => {
						document.body.dataset.signAttempt = "yes";
						throw Error("Test wallet cannot sign");
					},
				},
			},
		});
		const register = ({
			register,
		}: {
			register: (...wallets: unknown[]) => void;
		}) =>
			register(
				makeWallet(
					"Receiver fixture",
					"So11111111111111111111111111111111111111112",
				),
				makeWallet("Sender fixture", "11111111111111111111111111111112"),
			);
		window.dispatchEvent(
			new CustomEvent("wallet-standard:register-wallet", { detail: register }),
		);
	});
	await btn(page, "Connect Receiver fixture");
	await expect(page.getByText(/This is the receiving account/)).toBeVisible();
	await expect(page.locator("[data-pay]")).toBeHidden();
	await expect(page.getByText("Connect Sender fixture")).toBeHidden();
	await btn(page, "Disconnect Receiver fixture");
	await btn(page, "Connect Sender fixture");
	await expect(page.locator("[data-pay]")).toBeVisible();
	await page.route("**/prepare/**", async (route) => {
		await page.evaluate(() =>
			window.dispatchEvent(new Event("fixture-change")),
		);
		await route.fulfill({ body: "isolated cancellation test" });
	});
	await page.locator("[data-pay]").click();
	await expect(
		page.getByText(/Account changed or request expired/),
	).toBeVisible();
	await expect(page.locator("body")).not.toHaveAttribute("data-sign-attempt");
	await btn(page, "Disconnect Sender fixture");
	await expect(page.locator("[data-pay]")).toBeHidden();
	await page.clock.fastForward(25 * 3600000);
	await expect(page.locator(".qr")).toBeHidden();
	await expect(
		page.getByRole("button", { name: "Scan payment QR" }),
	).toBeHidden();
	await expect(
		page.getByRole("button", { name: "Check payment" }),
	).toBeVisible();
	await page.clock.setSystemTime(new Date());
	await nav(page, "Treasury");
	await expect(page.getByText("Wallet value vs. goal")).toHaveCount(0);
	if (process.env.LIVE_READS === "1") {
		await expect(page.getByRole("slider")).toBeVisible();
		const before = await page.locator("output").textContent();
		await page.getByRole("slider").press("Home");
		await expect(page.locator("output")).not.toHaveText(before || "");
		await expect(
			page.getByText("On-chain data provided by GeckoTerminal"),
		).toBeVisible();
		await expect(page.getByText(/Reported value of both assets/)).toBeVisible();
		const links = await page
			.locator('a[href*="/solana/pools/"]')
			.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
		expect(links.length).toBeGreaterThan(0);
		expect(new Set(links).size).toBe(links.length);
		for (const link of links)
			expect(link).toMatch(
				/^https:\/\/www\.geckoterminal\.com\/solana\/pools\/[1-9A-HJ-NP-Za-km-z]{32,44}$/,
			);
	} else await expect(page.getByText("Prices unavailable.")).toBeVisible();
	await inspect("treasury");
	await nav(page, "Activity");
	await inspect("activity");
	await fill(page, "q", "fixed meal");
	await btn(page, "Apply filters");
	await expect(page.locator("article")).toHaveCount(1);
	await expect(
		page.getByRole("link", { name: "Download CSV" }),
	).toHaveAttribute("href", /q=fixed/);
	const expense = page.locator("article");
	await expense.getByText("Record ID", { exact: true }).click();
	const recordId = await expense.locator("code").textContent();
	if (!recordId) throw new Error("Missing expense record ID");
	const recordLink = expense.getByRole("link", { name: "Download record" });
	const recordPath = await recordLink.getAttribute("href");
	if (!recordPath) throw Error("Missing signed record link");
	const [file] = await Promise.all([
		page.waitForEvent("download"),
		recordLink.click(),
	]);
	expect(file.suggestedFilename()).toBe(`mosaic-${recordId}.png`);
	const bytes = await readFile(await file.path());
	const groupPath = new URL(".", url).href;
	const scan = async (buffer: Buffer) => {
		await other.goto(groupPath + "Activity");
		await other.getByText("Scan receipt", { exact: true }).click();
		await other.locator("[name=receipt]").setInputFiles({
			name: "shared.png",
			mimeType: "image/png",
			buffer,
		});
		await btn(other, "Check file");
	};
	const altered = Buffer.from(bytes);
	altered[40] ^= 1;
	await scan(altered);
	await expect(
		other.getByRole("heading", { name: "File not verified" }),
	).toBeVisible();
	await scan(bytes);
	await expect(
		other.getByRole("heading", { name: "Manual record matched" }),
	).toBeVisible();
	await expect(other.locator("main")).toContainText(recordId);
	await expect(other.locator("main")).toContainText("USD 10.00");
	await nav(other, "View transaction");
	await expect(other.locator("article")).toHaveCount(1);
	await expect(other.locator("article")).toContainText("fixed meal");
	await nav(page, "Clear filters");
	const entryCount = await page.locator("article").count();
	await scan(bytes);
	await nav(other, "Back to activity");
	await expect(other.locator("article")).toHaveCount(entryCount);
	const download = page.waitForEvent("download");
	await nav(page, "Download CSV");
	expect(await (await download).failure()).toBeNull();
	await nav(page, "Settings");
	await inspect("settings");
	await page.locator("summary").filter({ hasText: "testmember" }).click();
	await btn(page, "Suspend access");
	expect((await other.request.get(url)).status()).toBe(400);
	await page.locator("summary").filter({ hasText: "Suspended" }).click();
	await btn(page, "Restore access");
	expect((await other.request.get(url)).status()).toBe(200);
	// A previously loaded member form must lose write access immediately.
	await nav(other, "Expenses");
	await fill(other, "note", "Must not be saved");
	await fill(other, "category", "Food");
	await fill(other, "amount", "2");
	await page.locator("summary").filter({ hasText: "testmember" }).click();
	await page
		.locator('form:has([value="role"]) select[name=role]')
		.selectOption("Viewer");
	await btn(page, "Update role");
	await btn(other, "Save expense");
	await expect(other.getByRole("alert")).toBeVisible();
	await other.goto(groupPath + "Contributions");
	await expect(other).toHaveURL(groupPath + "Activity");
	await expect(
		other.getByRole("heading", { name: "Transactions" }),
	).toBeVisible();
	await expect(other.locator("main")).not.toContainText("Must not be saved");
	await expect(other.locator("main")).not.toContainText("Role changed");
	await expect(
		other.locator(
			"main nav,main [data-pay],main .qr,main a[download],main #print,main [name=action]",
		),
	).toHaveCount(0);
	for (const path of [
		recordPath,
		groupPath + "export",
		groupPath + "wallet.csv",
		groupPath + "prepare/" + recordId + "/" + address,
	]) {
		expect((await other.request.get(path)).status()).toBe(403);
	}
	await btn(page, "Sign out");
	await page.locator("header").getByRole("link", { name: "Log in" }).click();
	await fill(page, "name", "testowner");
	await fill(page, "password", password);
	await btn(page, "Log in");
	await expect(page.getByText("Demo · Test household")).toBeVisible();
	await other.close();
});
