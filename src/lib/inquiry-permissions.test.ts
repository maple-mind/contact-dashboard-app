import { describe, expect, it } from "vitest";
import {
	canAccessInquiry,
	canChangeStatus,
	visibilityFilter,
} from "./inquiry-permissions";

const admin = { id: "admin-1", role: "ADMIN" };
const member = { id: "member-1", role: "MEMBER" };

describe("visibilityFilter", () => {
	it("管理者は条件なしで全件が対象になる", () => {
		expect(visibilityFilter(admin)).toEqual({});
	});

	it("担当者は自分が担当する問い合わせに絞られる", () => {
		expect(visibilityFilter(member)).toEqual({ assigneeId: "member-1" });
	});

	it.each([
		["小文字の admin", "admin"],
		["空文字", ""],
		["未知のロール", "OWNER"],
	])("%s は担当者として扱う", (_, role) => {
		expect(visibilityFilter({ id: "user-1", role })).toEqual({
			assigneeId: "user-1",
		});
	});
});

describe("canAccessInquiry", () => {
	it("管理者は他人が担当する問い合わせにアクセスできる", () => {
		expect(canAccessInquiry(admin, { assigneeId: "member-1" })).toBe(true);
	});

	it("管理者は未割当の問い合わせにアクセスできる", () => {
		expect(canAccessInquiry(admin, { assigneeId: null })).toBe(true);
	});

	it("担当者は自分が担当する問い合わせにアクセスできる", () => {
		expect(canAccessInquiry(member, { assigneeId: "member-1" })).toBe(true);
	});

	it("担当者は他人が担当する問い合わせにアクセスできない", () => {
		expect(canAccessInquiry(member, { assigneeId: "member-2" })).toBe(false);
	});

	it("担当者は未割当の問い合わせにアクセスできない", () => {
		expect(canAccessInquiry(member, { assigneeId: null })).toBe(false);
	});
});

describe("canChangeStatus", () => {
	it("担当者は遷移ルールで許可された変更ができる", () => {
		expect(canChangeStatus(member, "OPEN", "IN_PROGRESS")).toBe(true);
	});

	it("担当者は OPEN へ戻せない", () => {
		expect(canChangeStatus(member, "CLOSED", "OPEN")).toBe(false);
	});

	it("管理者は遷移ルールに関係なく OPEN へ戻せる", () => {
		expect(canChangeStatus(admin, "CLOSED", "OPEN")).toBe(true);
	});
});
