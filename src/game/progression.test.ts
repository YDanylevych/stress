import { describe, expect, it } from "vitest";
import type { GameResult, GameResults } from "../models/game";
import type { Lesson } from "../models/lesson";
import type { LessonProgress } from "../models/user";
import {
	getLessonAvailability,
	getLessonGrade,
	getLessonProgression,
} from "./progression";

function scored(
	gameType: "matching" | "grammar" | "listening",
	firstTryCorrect: number,
	totalItems: number,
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
	memoryMismatches: 0,
};

function lesson(id: string, level: 1 | 2 | 3, order: number): Lesson {
	return {
		id,
		level,
		order,
		title: id,
		titleSl: id,
		icon: "",
		content: { wordIds: [], grammarHints: [], grammar: [] },
	};
}

const done: LessonProgress = {
	stars: 1,
	completedAt: "2026-12-09T00:00:00.000Z",
};

describe("getLessonGrade", () => {
	it("averages the three graded games (Colours example: 95.8 % = 3 stars)", () => {
		const games = {
			memory,
			matching: scored("matching", 7, 8),
			grammar: scored("grammar", 4, 4),
			listening: scored("listening", 8, 8),
		} as GameResults;
		const grade = getLessonGrade(games);
		expect(grade.allRequiredFinished).toBe(true);
		expect(grade.accuracy).toBeCloseTo(0.9583, 3);
		expect(grade.stars).toBe(3);
		expect(grade.newlyCompleted).toBe(true);
	});

	it("gives no stars until all four games are played", () => {
		const games = {
			matching: scored("matching", 8, 8),
			grammar: scored("grammar", 4, 4),
			listening: scored("listening", 8, 8),
		} as GameResults;
		const grade = getLessonGrade(games);
		expect(grade.allRequiredFinished).toBe(false);
		expect(grade.stars).toBe(0);
		expect(grade.isComplete).toBe(false);
	});

	it("keeps the better earlier result", () => {
		const games = {
			memory,
			matching: scored("matching", 4, 8),
			grammar: scored("grammar", 2, 4),
			listening: scored("listening", 4, 8),
		} as GameResults;
		const previous: LessonProgress = {
			stars: 3,
			completedAt: "2026-12-01T00:00:00.000Z",
		};
		const grade = getLessonGrade(games, previous);
		expect(grade.stars).toBe(3);
		expect(grade.newlyCompleted).toBe(false);
	});
});

describe("getLessonProgression", () => {
	const lessons = [
		lesson("c", 2, 100),
		lesson("a", 1, 100),
		lesson("b", 1, 200),
	];

	it("orders by level and order and opens only the first lesson", () => {
		const progression = getLessonProgression(lessons, {});
		expect(progression.map((entry) => entry.lesson.id)).toEqual([
			"a",
			"b",
			"c",
		]);
		expect(progression.map((entry) => entry.status)).toEqual([
			"current",
			"locked",
			"locked",
		]);
	});

	it("unlocks the next lesson after the previous one is completed", () => {
		const progression = getLessonProgression(lessons, { a: done });
		expect(progression.map((entry) => entry.status)).toEqual([
			"done",
			"current",
			"locked",
		]);
	});

	it("treats a lesson with 0 stars as not completed", () => {
		const started: LessonProgress = { stars: 0, games: {} };
		expect(getLessonAvailability(lessons, { a: started }, "b")).toBe(
			"locked",
		);
	});

	it("reports unknown lessons as locked", () => {
		expect(getLessonAvailability(lessons, {}, "missing")).toBe("locked");
	});
});

describe("independent secondary modules", () => {
	it("allows every new module without A1 completions and keeps legacy locks", () => {
		const modules = [
			{ ...lesson("technology-b1", 1, 100), independent: true },
			{ ...lesson("travel-b1", 1, 200), independent: true },
			{ ...lesson("future-careers-b2", 2, 100), independent: true },
			{ ...lesson("school-exams-b2", 2, 200), independent: true },
		];
		expect(
			getLessonProgression(modules, {}).every(
				(entry) => entry.status === "current",
			),
		).toBe(true);
		expect(getLessonAvailability(modules, {}, "school-exams-b2")).toBe(
			"current",
		);
		expect(
			getLessonAvailability(
				[lesson("a", 1, 100), lesson("b", 1, 200)],
				{},
				"b",
			),
		).toBe("locked");
	});
	it("uses new IDs so legacy results cannot complete B1 modules", () => {
		const modules = [
			{ ...lesson("technology-b1", 1, 100), independent: true },
		];
		expect(
			getLessonAvailability(modules, { colours: done }, "technology-b1"),
		).toBe("current");
		expect(
			getLessonAvailability(
				modules,
				{ "technology-b1": done },
				"technology-b1",
			),
		).toBe("done");
	});
});
