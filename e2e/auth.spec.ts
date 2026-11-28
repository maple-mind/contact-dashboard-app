import { expect, test } from "@playwright/test";

test("ログインしていなければログイン画面に移動する", async ({ page }) => {
	await page.goto("/");

	await expect(page).toHaveURL(/\/login$/);
	await expect(page.getByRole("heading", { name: "ログイン" })).toBeVisible();
});
