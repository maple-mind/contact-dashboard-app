import { expect, test } from "@playwright/test";
import {
	ADMIN_EMAIL,
	MEMBER_EMAIL,
	MEMBER_NAME,
	expectNotFound,
	login,
} from "./helpers";

test("担当者は他人が担当する問い合わせを URL を直接開いても見られない", async ({
	page,
}) => {
	// 管理者の一覧から、担当者（田中）以外が担当している問い合わせの URL を取る
	await login(page, ADMIN_EMAIL);
	const othersInquiry = page
		.getByRole("table")
		.getByRole("row")
		.filter({ has: page.getByRole("link") })
		.filter({ hasNotText: MEMBER_NAME })
		.first()
		.getByRole("link");
	const href = await othersInquiry.getAttribute("href");
	expect(href).toBeTruthy();

	// ログインし直して、担当者としてその URL を開く
	await page.context().clearCookies();
	await login(page, MEMBER_EMAIL);
	await page.goto(href!);

	await expectNotFound(page);
});
