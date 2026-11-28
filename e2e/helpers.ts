import { expect, type Page } from "@playwright/test";

// prisma/seed.ts で作られるデモアカウント
export const ADMIN_EMAIL = "admin@example.com";
export const MEMBER_EMAIL = "member@example.com";
export const MEMBER_NAME = "田中 美咲";
const PASSWORD = "demo1234";

export async function login(page: Page, email: string) {
	await page.goto("/login");
	await page.getByLabel("メールアドレス").fill(email);
	await page.getByLabel("パスワード").fill(PASSWORD);
	await page.getByRole("button", { name: "ログイン", exact: true }).click();

	await expect(
		page.getByRole("heading", { name: "問い合わせ一覧" }),
	).toBeVisible();
}

// 見られない問い合わせは notFound() により Next.js 標準の 404 画面になる
export async function expectNotFound(page: Page) {
	await expect(
		page.getByRole("heading", { name: "This page could not be found." }),
	).toBeVisible();
}
