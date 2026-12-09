import { describe, expect, it } from "vitest";
import type { GameSessionAction } from "../models/game";
import {
	createGameSession,
	gameSessionReducer,
	getSessionSummary,
	type GameSessionState,
} from "./session";

function play(state: GameSessionState, actions: GameSessionAction[]) {
	return actions.reduce(gameSessionReducer, state);
}

describe("game session", () => {
	it("requires non-empty, unique item ids", () => {
		expect(() =>
			createGameSession({ gameType: "grammar", itemIds: [] }),
		).toThrow();
		expect(() =>
			createGameSession({ gameType: "grammar", itemIds: ["a", "a"] }),
		).toThrow();
		expect(() =>
			createGameSession({ gameType: "grammar", itemIds: ["a", " "] }),
		).toThrow();
	});

	it("counts first-try answers and lists items with errors", () => {
		const start = createGameSession({
			gameType: "grammar",
			itemIds: ["q1", "q2", "q3", "q4"],
		});
		const end = play(start, [
			{ type: "answer", itemId: "q1", correct: false },
			{ type: "answer", itemId: "q1", correct: false },
			{ type: "answer", itemId: "q1", correct: true },
			{ type: "answer", itemId: "q2", correct: true },
			{ type: "answer", itemId: "q3", correct: true },
			{ type: "answer", itemId: "q4", correct: true },
		]);
		const summary = getSessionSummary(end);
		expect(summary.isComplete).toBe(true);
		expect(summary.firstTryCorrect).toBe(3);
		expect(summary.firstAttemptErrorItems).toBe(1);
		expect(summary.rawIncorrectSubmissions).toBe(2);
		expect(summary.errorItemIds).toEqual(["q1"]);
		expect(summary.result).toMatchObject({
			gameType: "grammar",
			totalItems: 4,
			firstTryCorrect: 3,
		});
	});

	it("has no result until every item is resolved", () => {
		const start = createGameSession({
			gameType: "listening",
			itemIds: ["a", "b"],
		});
		const half = play(start, [
			{ type: "answer", itemId: "a", correct: true },
		]);
		const summary = getSessionSummary(half);
		expect(summary.isComplete).toBe(false);
		expect(summary.progress).toBe(0.5);
		expect(summary.result).toBeNull();
	});

	it("ignores answers to resolved or unknown items", () => {
		const start = createGameSession({
			gameType: "matching",
			itemIds: ["a", "b"],
		});
		const end = play(start, [
			{ type: "answer", itemId: "a", correct: true },
			{ type: "answer", itemId: "a", correct: false },
			{ type: "answer", itemId: "x", correct: false },
		]);
		expect(getSessionSummary(end).rawIncorrectSubmissions).toBe(0);
		expect(getSessionSummary(end).errorItemIds).toEqual([]);
	});

	it("tracks mismatches in the memory game without a score", () => {
		const start = createGameSession({
			gameType: "memory",
			itemIds: ["a", "b"],
		});
		const end = play(start, [
			{ type: "memory-mismatch" },
			{ type: "resolve-pair", itemId: "a" },
			{ type: "memory-mismatch" },
			{ type: "resolve-pair", itemId: "b" },
		]);
		const summary = getSessionSummary(end);
		expect(summary.memoryMismatches).toBe(2);
		expect(summary.firstTryCorrect).toBeNull();
		expect(summary.errorItemIds).toEqual([]);
		expect(summary.result?.gameType).toBe("memory");
	});
});
