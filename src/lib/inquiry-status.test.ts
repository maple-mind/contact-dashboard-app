import { describe, expect, it } from "vitest";
import { canTransition } from "./inquiry-status";

describe("canTransition", () => {
	it.each([
		["OPEN", "IN_PROGRESS"],
		["OPEN", "PENDING"],
		["OPEN", "CLOSED"],
		["IN_PROGRESS", "PENDING"],
		["IN_PROGRESS", "CLOSED"],
		["PENDING", "IN_PROGRESS"],
		["PENDING", "CLOSED"],
		["CLOSED", "IN_PROGRESS"],
		["CLOSED", "PENDING"],
	] as const)("%s から %s へは遷移できる", (from, to) => {
		expect(canTransition(from, to)).toBe(true);
	});

	it.each(["IN_PROGRESS", "PENDING", "CLOSED"] as const)(
		"%s から OPEN へは戻せない",
		(from) => {
			expect(canTransition(from, "OPEN")).toBe(false);
		},
	);

	it.each(["OPEN", "IN_PROGRESS", "PENDING", "CLOSED"] as const)(
		"%s から同じステータスへは遷移できない",
		(status) => {
			expect(canTransition(status, status)).toBe(false);
		},
	);
});
