import type { Prisma } from "@/generated/prisma/client";
import type { InquiryStatus } from "@/generated/prisma/enums";
import { canTransition } from "./inquiry-status";

export type Viewer = { id: string; role: string };

function isAdmin(viewer: Viewer) {
	return viewer.role === "ADMIN";
}

// ログインしている人が見てよい問い合わせの範囲を、DB の検索条件に変える
export function visibilityFilter(viewer: Viewer): Prisma.InquiryWhereInput {
	return isAdmin(viewer) ? {} : { assigneeId: viewer.id };
}

// 管理者か、その問い合わせの担当者本人なら true を返す
export function canAccessInquiry(
	viewer: Viewer,
	inquiry: { assigneeId: string | null },
) {
	return isAdmin(viewer) || inquiry.assigneeId === viewer.id;
}

// 管理者は遷移ルールを迂回できる
export function canChangeStatus(
	viewer: Viewer,
	from: InquiryStatus,
	to: InquiryStatus,
) {
	return isAdmin(viewer) || canTransition(from, to);
}
