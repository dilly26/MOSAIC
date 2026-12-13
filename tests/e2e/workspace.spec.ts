import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { randomUUID } from "node:crypto";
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
	const password = randomUUID();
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
		page.getByText("Save for a goal, split a bill and see who paid."),
	).toBeVisible();
	await expect(
		page.locator("header").getByRole("link", { name: "Log in" }),
	).toHaveAttribute("href", "/login");
	await expect(page.locator("footer strong")).toHaveText("MOSAIC");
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
		for (const animation of animations) animation.pause();
		seek(868);
		const forward = matrix(world).m43;
		seek(3100);
		const backward = matrix(world).m43;
		const separated = cubes.filter((cube) => {
			const m = matrix(cube);
			return Math.hypot(m.m41, m.m42, m.m43) > 20;
		}).length;
		const distorted = cubes.filter((cube) => {
			const m = matrix(cube);
			return Math.abs(Math.hypot(m.m11, m.m12, m.m13) - 1) > 0.2;
		}).length;
		seek(5920);
		const rejoined = cubes.every((cube) => matrix(cube).isIdentity);
		seek(3100);
		return { forward, backward, separated, distorted, rejoined };
	});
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
	await expect(page.getByText("Your group controls its money.")).toHaveCount(0);
	const motion = page.getByRole("button", { name: "Pause animation" });
	await motion.click();
	await expect(
		page.getByRole("button", { name: "Play animation" }),
	).toHaveAttribute("aria-pressed", "true");
	await expect(page.locator(".cube").first()).toHaveCSS(
		"animation-play-state",
		"paused",
	);
	await page.getByRole("button", { name: "Play animation" }).click();
	await expect(page.locator(".cube").first()).toHaveCSS(
		"animation-play-state",
		"running",
	);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await expect(page.locator(".cube").first()).toHaveCSS(
		"animation-name",
		"none",
	);
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await inspect("home");
	await page.getByRole("link", { name: "See how it works" }).click();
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
	await page.locator("header").getByRole("link", { name: "Log in" }).click();
	await expect(
		page.getByRole("heading", { name: "Welcome back" }),
	).toBeVisible();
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
	await fill(page, "goal", "100");
	await btn(page, "Create group");
	const url = page.url();
	await expect(
		page.getByText("Money received", { exact: false }),
	).toBeVisible();
	expect((await other.request.get(url)).status()).toBe(400);
	await page.goto("/how-it-works");
	await nav(page, "Open group settings");
	await expect(page).toHaveURL(/Settings$/);
	await btn(page, "Create invitation");
	await fill(
		other,
		"code",
		(await page.locator("#invite").textContent()) || "",
	);
	await btn(other, "Join group");
	await page.goto(url);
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
	await fill(page, "note", "Meal");
	await fill(page, "amount", "10.01");
	await fill(page, "category", "Food");
	await page
		.locator("[name=receipt]")
		.setInputFiles(info.outputPath("home360.png"));
	await btn(page, "Save expense");
	await expect(page.getByText(/testmember pays testowner/)).toBeVisible();
	await inspect("expenses");
	await btn(page, "Record as paid");
	await expect(page.getByText("All settled.")).toBeVisible();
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
		await expect(page.getByText(/testmember pays testowner/)).toBeVisible();
		await btn(page, "Record as paid");
	}
	await page.emulateMedia({ reducedMotion: "reduce" });
	await nav(page, "Overview");
	await expect(page.locator(".world")).toHaveCSS("animation-name", "none");
	await nav(page, "Contributions");
	await page.getByText("Test a SOL payment").click();
	const sol = page.locator("form:has(input[name=recipient])");
	await sol
		.locator("[name=recipient]")
		.fill("So11111111111111111111111111111111111111112");
	await sol.locator("[name=amount]").fill("0.001");
	await sol.locator("[name=note]").fill("Demo verification");
	await btn(page, "Create test request");
	await expect(page.locator(".qr")).toBeVisible();
	await inspect("payments");
	await nav(page, "Treasury");
	if (process.env.LIVE_READS === "1") {
		await expect(page.getByRole("slider")).toBeVisible();
		const before = await page.locator("output").textContent();
		await page.getByRole("slider").press("Home");
		await expect(page.locator("output")).not.toHaveText(before || "");
		await expect(page.getByText("Data from GeckoTerminal")).toBeVisible();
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
	await nav(page, "Clear filters");
	const receipt = await page
		.getByRole("link", { name: "View receipt" })
		.getAttribute("href");
	expect(
		(await page.request.get(receipt || "")).headers()["content-type"],
	).toContain("image/jpeg");
	const download = page.waitForEvent("download");
	await nav(page, "Download CSV");
	expect(await (await download).failure()).toBeNull();
	await nav(page, "Settings");
	await inspect("settings");
	await btn(page, "Sign out");
	await page.locator("header").getByRole("link", { name: "Log in" }).click();
	await fill(page, "name", "testowner");
	await fill(page, "password", password);
	await btn(page, "Sign in");
	await expect(page.getByText("Demo · Test household")).toBeVisible();
	await other.close();
});
