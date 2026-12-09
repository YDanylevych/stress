import { describe, expect, it } from "vitest";
import type { GameResult } from "../models/game";
import {
	getBestGameResult,
	getGameAccuracy,
	getGameStars,
	getStarsForAccuracy,
} from "./scoring";

function scored(
	gameType: "matching" | "grammar" | "listening",
	firstTryCorrect: number,
	totalItems = 8,
): GameResult {
	const errors = totalItems - firstTryCorrect;
	return {
		gameType,
		totalItems,
		firstTryCorrect,
		firstAttemptErrorItems: errors,
		rawIncorrectSubmissions: errors,
		memoryMismatches: 0,
	};
}

const memory: GameResult = {
	gameType: "memory",
	totalItems: 8,
	firstTryCorrect: null,
	firstAttemptErrorItems: 0,
	rawIncorrectSubmissions: 0,
	memoryMismatches: 3,
};

describe("getStarsForAccuracy", () => {
	it("gives 3 stars from 90 % on", () => {
		expect(getStarsForAccuracy(1)).toBe(3);
		expect(getStarsForAccuracy(0.9)).toBe(3);
	});

	it("gives 2 stars from 70 % to below 90 %", () => {
		expect(getStarsForAccuracy(0.875)).toBe(2);
		expect(getStarsForAccuracy(0.7)).toBe(2);
	});

	it("gives 1 star below 70 %", () => {
		expect(getStarsForAccuracy(0.69)).toBe(1);
		expect(getStarsForAccuracy(0)).toBe(1);
	});

	it("rejects accuracy outside 0–1", () => {
		expect(() => getStarsForAccuracy(1.1)).toThrow();
		expect(() => getStarsForAccuracy(-0.1)).toThrow();
		expect(() => getStarsForAccuracy(Number.NaN)).toThrow();
	});
});

describe("getGameAccuracy and getGameStars", () => {
	it("uses the share of first-try correct answers", () => {
		expect(getGameAccuracy(scored("matching", 7))).toBe(0.875);
		expect(getGameStars(scored("matching", 7))).toBe(2);
		expect(getGameStars(scored("grammar", 4, 4))).toBe(3);
	});

	it("does not grade the memory game", () => {
		expect(getGameAccuracy(memory)).toBeNull();
		expect(getGameStars(memory)).toBeNull();
	});

	it("rejects impossible results", () => {
		expect(() => getGameAccuracy(scored("listening", 9))).toThrow();
		expect(() => getGameAccuracy(scored("listening", 0, 0))).toThrow();
	});
});

describe("getBestGameResult", () => {
	it("keeps a better new attempt", () => {
		const previous = scored("matching", 5);
		const attempt = scored("matching", 8);
		expect(getBestGameResult(previous, attempt)).toBe(attempt);
	});

	it("keeps the previous result when the attempt is not better", () => {
		const previous = scored("matching", 8);
		expect(getBestGameResult(previous, scored("matching", 6))).toBe(
			previous,
		);
		expect(getBestGameResult(previous, scored("matching", 8))).toBe(
			previous,
		);
	});

	it("refuses to compare different games", () => {
		expect(() =>
			getBestGameResult(scored("matching", 8), scored("grammar", 8)),
		).toThrow();
	});
});
