import { expect, test } from "@playwright/test";

test("signup hints appear only when needed", async ({ page }, info) => {
	await page.goto("/register");
	const name = page.locator("input[name=name]");
	const password = page.locator("input[name=password]");
	await expect(name).toHaveAttribute("placeholder", "Min 3");
	await expect(page.locator("#username-error")).toBeHidden();
	await expect(page.locator("#password-help")).toBeHidden();
	for (const width of [360, 1440]) {
		await page.setViewportSize({ width, height: 800 });
		await page.screenshot({ path: info.outputPath(`signup${width}.png`) });
	}
	await name.fill("ab");
	await password.fill("onlylowercase");
	await page.getByRole("button", { name: "Create account" }).click();
	await expect(page.locator("#username-error")).toBeVisible();
	await expect(page.locator("#password-help")).toBeVisible();
	await name.fill("demo");
	await password.fill("CorrectExample!");
	await expect(page.locator("#username-error")).toBeHidden();
	await expect(page.locator("#password-help")).toBeHidden();
	await page.goto("/login");
	await expect(page.locator("input[name=password]")).not.toHaveAttribute(
		"pattern",
	);
});

test("guide links keep each task through login and signup", async ({
	page,
}) => {
	const tabs = [
		"Overview",
		"Settings",
		"Contributions",
		"Expenses",
		"Activity",
		"Treasury",
	];
	await page.goto("/how-it-works");
	const links = page.locator(".tour-steps a");
	await expect(links).toHaveCount(tabs.length);
	for (const [index, tab] of tabs.entries()) {
		const link = links.nth(index);
		await expect(link).toHaveAttribute("href", `/workspace?tab=${tab}`);
		await link.click();
		await expect(page).toHaveURL(`/login?tab=${tab}`);
		await page.getByRole("link", { name: "Sign up" }).click();
		await expect(page).toHaveURL(`/register?tab=${tab}`);
		await expect(page.locator("form")).toHaveAttribute(
			"action",
			`/register?tab=${tab}`,
		);
		await page.goto("/how-it-works");
	}
});
