import { describe, expect, it } from "vitest";
import { getMistakeId, type Mistake } from "../models/mistake";
import { isKnownMistakeItem, sortMistakes } from "../services/mistakes";
import {
	getExpectedAnswer,
	getMistakeDetails,
	getReviewRound,
	isTypedAnswerCorrect,
	normalizeAnswer,
	REVIEW_ROUND_SIZE,
} from "./mistakes";

function mistake(
	kind: Mistake["kind"],
	itemId: string,
	lessonId: string,
	count = 1,
	lastWrongAt: string | null = null,
): Mistake {
	return {
		id: getMistakeId(kind, itemId),
		kind,
		itemId,
		lessonId,
		count,
		lastGame: "review",
		lastWrongAt,
	};
}

describe("getMistakeId", () => {
	it("joins kind and item id (same id as in Firestore rules)", () => {
		expect(getMistakeId("word", "red")).toBe("word_red");
		expect(getMistakeId("reading", "screen-time.q5")).toBe(
			"reading_screen-time.q5",
		);
	});
});

describe("typed answers", () => {
	it("ignores case, outer spaces and repeated spaces", () => {
		expect(normalizeAnswer("  Ice   Cream ")).toBe("ice cream");
		expect(isTypedAnswerCorrect(" RED ", "red")).toBe(true);
	});

	it("treats curly and straight apostrophes the same", () => {
		expect(isTypedAnswerCorrect("don’t", "don't")).toBe(true);
	});

	it("rejects empty and wrong answers", () => {
		expect(isTypedAnswerCorrect("   ", "red")).toBe(false);
		expect(isTypedAnswerCorrect("blue", "red")).toBe(false);
	});
});

describe("getMistakeDetails and getExpectedAnswer", () => {
	it("finds a word mistake and expects the English word", () => {
		const details = getMistakeDetails(mistake("word", "red", "colours"));
		expect(details?.kind).toBe("word");
		expect(details && getExpectedAnswer(details)).toBe("red");
	});

	it("finds a grammar mistake and expects the correct option", () => {
		const details = getMistakeDetails(
			mistake("grammar", "colours-1", "colours"),
		);
		expect(details?.kind).toBe("grammar");
		expect(details && getExpectedAnswer(details)).toBe("is");
	});

	it("finds a reading mistake and expects the correct option", () => {
		const details = getMistakeDetails(
			mistake("reading", "screen-time.q5", "screen-time"),
		);
		expect(details?.kind).toBe("reading");
		expect(details && getExpectedAnswer(details)).toBe(
			"To help students use technology more consciously",
		);
	});

	it("returns null for items that no longer exist", () => {
		expect(getMistakeDetails(mistake("word", "red", "missing"))).toBeNull();
		expect(
			getMistakeDetails(mistake("grammar", "missing", "colours")),
		).toBeNull();
		expect(
			getMistakeDetails(
				mistake("reading", "screen-time.q99", "screen-time"),
			),
		).toBeNull();
	});
});

describe("getReviewRound", () => {
	it("takes at most 10 mistakes and skips unknown ones", () => {
		const words = [
			"red",
			"blue",
			"green",
			"yellow",
			"orange",
			"purple",
			"black",
			"white",
		];
		const mistakes = [
			mistake("word", "missing", "colours"),
			...words.map((word) => mistake("word", word, "colours")),
			mistake("grammar", "colours-1", "colours"),
			mistake("grammar", "colours-2", "colours"),
			mistake("reading", "screen-time.q5", "screen-time"),
		];
		const round = getReviewRound(mistakes);
		expect(REVIEW_ROUND_SIZE).toBe(10);
		expect(round).toHaveLength(10);
		expect(round[0].mistake.itemId).toBe("red");
	});
});

describe("mistake list helpers", () => {
	it("checks that the item still belongs to its lesson or text", () => {
		expect(isKnownMistakeItem("word", "red", "colours")).toBe(true);
		expect(isKnownMistakeItem("word", "red", "numbers")).toBe(false);
		expect(isKnownMistakeItem("grammar", "colours-1", "colours")).toBe(
			true,
		);
		expect(
			isKnownMistakeItem("reading", "screen-time.q1", "screen-time"),
		).toBe(true);
		expect(
			isKnownMistakeItem("reading", "gap-year.q1", "screen-time"),
		).toBe(false);
	});

	it("sorts by count, then by the most recent mistake", () => {
		const sorted = sortMistakes([
			mistake("word", "a", "x", 1, "2026-12-09T10:00:00.000Z"),
			mistake("word", "b", "x", 3, "2026-12-01T10:00:00.000Z"),
			mistake("word", "c", "x", 1, "2026-12-09T12:00:00.000Z"),
			mistake("word", "d", "x", 1, null),
		]);
		expect(sorted.map((item) => item.itemId)).toEqual(["b", "c", "a", "d"]);
	});
});
