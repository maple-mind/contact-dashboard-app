import { expect, test } from "@playwright/test";
import { ADMIN_EMAIL, MEMBER_EMAIL, login } from "./helpers";

test("未対応の問い合わせを対応中に変更できる", async ({ page }) => {
	await login(page, ADMIN_EMAIL);

	await page.getByRole("link", { name: /未対応/ }).click();
	await expect(page).toHaveURL(/status=OPEN/);

	const firstInquiry = page.getByRole("table").getByRole("link").first();
	const title = (await firstInquiry.textContent()) ?? "";
	await firstInquiry.click();

	await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);

	const statusSelect = page.getByRole("combobox", { name: "ステータス" });
	await statusSelect.click();
	await page.getByRole("option", { name: "対応中", exact: true }).click();
	await expect(statusSelect).toContainText("対応中");

	await expect(
		page.getByText("ステータスを「未対応」から「対応中」に変更"),
	).toBeVisible();

	await page.reload();
	await expect(
		page.getByRole("combobox", { name: "ステータス" }),
	).toContainText("対応中");
});

test("担当者は問い合わせを未対応に戻せない", async ({ page }) => {
	await login(page, MEMBER_EMAIL);

	await page.getByRole("table").getByRole("link").first().click();
	await page.getByRole("combobox", { name: "ステータス" }).click();

	await expect(page.getByRole("option").first()).toBeVisible();
	await expect(
		page.getByRole("option", { name: "未対応", exact: true }),
	).toHaveCount(0);
});
