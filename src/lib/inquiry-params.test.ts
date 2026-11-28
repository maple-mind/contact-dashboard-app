import { describe, expect, it } from "vitest";
import {
	buildListQuery,
	parseListParams,
	parseOrder,
	parsePage,
	parseQuery,
	parseSort,
	parseStatus,
} from "./inquiry-params";

describe("parseStatus", () => {
	it("定義済みのステータスはそのまま返す", () => {
		expect(parseStatus("OPEN")).toBe("OPEN");
	});

	it.each([
		["存在しない値", "BANANA"],
		["小文字", "open"],
		["空文字", ""],
		["配列", ["OPEN", "CLOSED"]],
		["未指定", undefined],
	])("%s は undefined を返す", (_, value) => {
		expect(parseStatus(value)).toBeUndefined();
	});
});

describe("parsePage", () => {
	it("正の整数はそのまま返す", () => {
		expect(parsePage("2")).toBe(2);
	});

	it.each([
		["未指定", undefined],
		["0", "0"],
		["負の数", "-5"],
		["小数", "1.5"],
		["数字でない", "abc"],
		["空文字", ""],
		["配列", ["2", "3"]],
	])("%s は 1 にフォールバックする", (_, value) => {
		expect(parsePage(value)).toBe(1);
	});
});

describe("parseSort", () => {
	it("許可された列はそのまま返す", () => {
		expect(parseSort("title")).toBe("title");
	});

	it.each([
		["存在しない列", "banana"],
		["許可していないリレーション", "customer"],
		["未指定", undefined],
	])("%s は createdAt にフォールバックする", (_, value) => {
		expect(parseSort(value)).toBe("createdAt");
	});
});

describe("parseOrder", () => {
	it.each([
		["asc", "title"],
		["desc", "title"],
		["asc", "createdAt"],
		["desc", "createdAt"],
	] as const)(
		"%s を指定したら、%s の標準の向きに関係なくそのまま返す",
		(value, sort) => {
			expect(parseOrder(value, sort)).toBe(value);
		},
	);

	it.each([
		["createdAt", "desc"],
		["title", "asc"],
		["status", "asc"],
		["priority", "desc"],
	] as const)("未指定なら %s の標準の向き（%s）を返す", (sort, expected) => {
		expect(parseOrder(undefined, sort)).toBe(expected);
	});

	it.each([
		["大文字", "ASC"],
		["不正な値", "xyz"],
		["配列", ["asc", "desc"]],
	])("%s は標準の向きを返す", (_, value) => {
		expect(parseOrder(value, "title")).toBe("asc");
	});
});

describe("parseQuery", () => {
	it("前後の空白を取り除く", () => {
		expect(parseQuery("  ログイン  ")).toBe("ログイン");
	});

	it.each([
		["空白のみ", "   "],
		["配列", ["a", "b"]],
		["未指定", undefined],
	])("%s は空文字を返す", (_, value) => {
		expect(parseQuery(value)).toBe("");
	});
});

describe("buildListQuery", () => {
	it("何も指定しなければ空文字を返す", () => {
		expect(buildListQuery({})).toBe("");
	});

	it("デフォルト値だけなら空文字を返す", () => {
		expect(buildListQuery({ sort: "createdAt", order: "desc", page: 1 })).toBe(
			"",
		);
	});

	it("絞り込みとページを付ける", () => {
		expect(buildListQuery({ status: "OPEN", page: 2 })).toBe(
			"?status=OPEN&page=2",
		);
	});

	it("日本語と空白はエンコードする", () => {
		expect(buildListQuery({ q: "返品 交換" })).toBe(
			"?q=%E8%BF%94%E5%93%81+%E4%BA%A4%E6%8F%9B",
		);
	});

	it("標準の向きなら order を省く", () => {
		expect(buildListQuery({ sort: "title", order: "asc" })).toBe("?sort=title");
	});

	it("標準と違う向きなら order を付ける", () => {
		expect(buildListQuery({ sort: "title", order: "desc" })).toBe(
			"?sort=title&order=desc",
		);
	});
});

// 詳細ページの「一覧に戻る」は、この往復で一覧の状態を復元している
describe("buildListQuery と parseListParams の往復", () => {
	it.each([
		{ status: "OPEN", q: "返品 交換", page: 2, sort: "title", order: "desc" },
		{ status: undefined, q: "", page: 1, sort: "title", order: "asc" },
		{ status: undefined, q: "", page: 1, sort: "createdAt", order: "desc" },
		{ status: "CLOSED", q: "", page: 3, sort: "createdAt", order: "asc" },
	] as const)(
		"$sort / $order を含む一覧の状態が、URL を経由しても元に戻る",
		(state) => {
			const query = buildListQuery(state);
			const params = Object.fromEntries(new URLSearchParams(query));
			expect(parseListParams(params)).toEqual(state);
		},
	);
});
