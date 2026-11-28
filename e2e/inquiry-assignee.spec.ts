import { expect, test } from "@playwright/test";
import { MEMBER_EMAIL, expectNotFound, login } from "./helpers";

test("担当者が担当を引き継ぐと、通知が出て一覧に戻る", async ({ page }) => {
	await login(page, MEMBER_EMAIL);

	await page.getByRole("table").getByRole("link").first().click();
	await expect(page).toHaveURL(/\/inquiries\//);
	const detailUrl = page.url();

	await page.getByRole("combobox", { name: "担当者" }).click();
	await page.getByRole("option", { name: "鈴木 陽介", exact: true }).click();

	await expect(
		page.getByText(
			"担当を変更しました。この問い合わせは一覧に表示されなくなります",
		),
	).toBeVisible();
	await expect(
		page.getByRole("heading", { name: "問い合わせ一覧" }),
	).toBeVisible();

	// 引き継ぎが保存されていれば、元の詳細ページはもう開けない
	await page.goto(detailUrl);
	await expectNotFound(page);
});
