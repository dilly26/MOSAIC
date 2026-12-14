import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { AxeBuilder } from "@axe-core/playwright";
test("one-time recovery replaces old codes and ends existing sessions", async ({
	page,
	browser,
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	const name = "demo_" + randomUUID().slice(0, 8);
	const pass = `${randomUUID()}Aa!`;
	await page.goto("/register");
	await page.getByLabel("Username").fill(name);
	await page.locator("[name=password]").fill(pass);
	await page.getByRole("button", { name: "Create account" }).click();
	const issue = async () => {
		await page.getByRole("link", { name: "Account", exact: true }).click();
		await page.getByLabel("Current password").fill(pass);
		await page.getByRole("button", { name: "Create recovery code" }).click();
		const code = (await page.locator("#recovery").textContent()) ?? "";
		expect(code).toMatch(/^[a-f0-9]{64}$/);
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
		await page.getByRole("link", { name: "Done" }).click();
		return code;
	};
	const old = await issue(),
		active = await issue();
	const context = await browser.newContext({
		baseURL: "http://127.0.0.1:3197",
	});
	const other = await context.newPage();
	await other.goto("/login");
	await other.getByRole("link", { name: "Forgot password?" }).click();
	expect(
		(
			await new AxeBuilder({ page: other })
				.withTags(["wcag2a", "wcag2aa"])
				.analyze()
		).violations,
	).toEqual([]);
	const replacement = `${randomUUID()}Aa!`;
	const reset = async (code: string) => {
		await other.goto("/recover");
		await other.getByLabel("Username").fill(name);
		await other.getByLabel("Recovery code").fill(code);
		await other.getByLabel("New password").fill(replacement);
		await other.getByRole("button", { name: "Reset password" }).click();
	};
	await reset(old);
	await expect(other.getByRole("alert")).toBeVisible();
	await reset(active);
	await expect(other.getByText("Password changed")).toBeVisible();
	await page.goto("/account");
	await expect(page).toHaveURL(/\/login$/);
	await reset(active);
	await expect(other.getByRole("alert")).toBeVisible();
	for (const password of [pass, replacement]) {
		await page.goto("/login");
		await page.getByLabel("Username").fill(name);
		await page.locator("[name=password]").fill(password);
		await page.locator('form[method="post"] button').click();
		if (password === pass) await expect(page.getByRole("alert")).toBeVisible();
		else await expect(page.getByText("New group")).toBeVisible();
	}
	await context.close();
});
