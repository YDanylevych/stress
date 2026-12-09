import { describe, expect, it } from "vitest";
import type { GameResult } from "../models/game";
import { getGameShells } from "./rewards";

function scored(firstTryCorrect: number, totalItems = 8): GameResult {
	const errors = totalItems - firstTryCorrect;
	return {
		gameType: "matching",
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
	memoryMismatches: 0,
};

describe("getGameShells", () => {
	it("gives 5 shells per star on the first play", () => {
		expect(getGameShells(scored(8))).toBe(15);
		expect(getGameShells(scored(7))).toBe(10);
		expect(getGameShells(scored(2))).toBe(5);
	});

	it("gives 10 shells for the memory game", () => {
		expect(getGameShells(memory)).toBe(10);
	});

	it("gives 3 shells for a replay without improvement", () => {
		expect(getGameShells(scored(8), scored(8))).toBe(3);
		expect(getGameShells(scored(2), scored(8))).toBe(3);
		expect(getGameShells(memory, memory)).toBe(3);
	});

	it("adds the improvement on a better replay", () => {
		// 1 zvezdica (5) -> 3 zvezdice (15): 3 + 10
		expect(getGameShells(scored(8), scored(2))).toBe(13);
	});

	it("refuses to compare different games", () => {
		expect(() => getGameShells(scored(8), memory)).toThrow();
	});
});
