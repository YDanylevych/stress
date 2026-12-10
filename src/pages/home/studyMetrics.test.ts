import { describe, expect, it } from "vitest";
import type { Lesson } from "../../models/lesson";
import type { LessonProgress } from "../../models/user";
import type { Reading } from "../../models/reading";
import {
	normalizeLessonTitle,
	summarizePractice,
	summarizeReadings,
} from "./studyMetrics";

const lessons: Lesson[] = [
	{
		id: "first",
		level: 1,
		order: 1,
		title: "First",
		titleSl: "Prva",
		icon: "",
		content: { wordIds: [], grammarHints: [], grammar: [] },
	},
	{
		id: "second",
		level: 1,
		order: 2,
		title: "Second",
		titleSl: "Druga",
		icon: "",
		content: { wordIds: [], grammarHints: [], grammar: [] },
	},
];
const baseResult = {
	totalItems: 8,
	rawIncorrectSubmissions: 1,
	firstAttemptErrorItems: 1,
	memoryMismatches: 0,
};
const readings: Reading[] = [
	{
		id: "text",
		title: "Text",
		titleSl: "Besedilo",
		topic: "School",
		level: "B1",
		paragraphs: ["A text."],
		questions: [
			{
				id: "q1",
				question: "First?",
				options: ["A", "B", "C"],
				correctIndex: 0,
				explanationSl: "Razlaga",
			},
			{
				id: "q2",
				question: "Second?",
				options: ["A", "B", "C"],
				correctIndex: 0,
				explanationSl: "Razlaga",
			},
		],
	},
];

describe("student learning summaries", () => {
	it("keeps independent secondary modules open without counting legacy course completions", () => {
		const modules: Lesson[] = Array.from({ length: 4 }, (_, index) => ({
			...lessons[0],
			id: `module-${index + 1}`,
			order: index,
			cefr: index < 2 ? "B1" : "B2",
			independent: true,
		}));
		const summary = summarizePractice(modules, {
			first: { stars: 3, completedAt: "2026-12-10T10:00:00Z" },
			"module-1": { stars: 2, completedAt: "2026-12-10T10:00:00Z" },
		});
		expect(summary.completedLessons).toBe(1);
		expect(summary.totalActivities).toBe(16);
		expect(
			summary.progression.every((entry) => entry.status !== "locked"),
		).toBe(true);
		expect(summary.nextLesson?.id).toBe("module-2");
	});

	it("keeps sequential lesson locks and shows no invented accuracy before practice", () => {
		const summary = summarizePractice(lessons, {});
		expect(summary.completedLessons).toBe(0);
		expect(summary.completedActivities).toBe(0);
		expect(summary.totalActivities).toBe(8);
		expect(summary.accuracy).toBeNull();
		expect(summary.nextLesson?.id).toBe("first");
		expect(summary.progression.map((entry) => entry.status)).toEqual([
			"current",
			"locked",
		]);
	});

	it("weights actual first-try answers across scored best results and excludes memory", () => {
		const progress: Record<string, LessonProgress> = {
			first: {
				stars: 0,
				games: {
					matching: {
						...baseResult,
						gameType: "matching",
						firstTryCorrect: 7,
					},
					grammar: {
						...baseResult,
						totalItems: 2,
						gameType: "grammar",
						firstTryCorrect: 1,
					},
					memory: {
						...baseResult,
						gameType: "memory",
						firstTryCorrect: null,
					},
				},
			},
		};
		const summary = summarizePractice(lessons, progress);
		expect(summary.completedActivities).toBe(3);
		expect(summary.correct).toBe(8);
		expect(summary.total).toBe(10);
		expect(summary.accuracy).toBe(80);
	});

	it("preserves legacy completed lessons without inventing their missing game details", () => {
		const summary = summarizePractice(lessons, {
			first: { stars: 2, completedAt: "2026-12-10T10:00:00Z" },
		});
		expect(summary.completedLessons).toBe(1);
		expect(summary.completedActivities).toBe(0);
		expect(summary.accuracy).toBeNull();
		expect(summary.nextLesson?.id).toBe("second");
	});

	it("ignores progress for content outside the current catalogue", () => {
		const summary = summarizePractice(lessons, {
			unknown: { stars: 3, completedAt: "2026-12-10T10:00:00Z" },
		});
		expect(summary.completedLessons).toBe(0);
	});

	it("treats a genuine zero reading score as completed, but rejects mismatched totals", () => {
		const result = { correct: 0, total: 2, completedAt: null };
		const summary = summarizeReadings(readings, {
			text: result,
			removed: { correct: 5, total: 5, completedAt: null },
		});
		expect(summary.completed).toHaveLength(1);
		expect(summary.accuracy).toBe(0);
		expect(summary.nextReading).toBeUndefined();
		expect(
			summarizeReadings(readings, { text: { ...result, total: 3 } })
				.completed,
		).toHaveLength(0);
		expect(summarizeReadings(readings, {}).accuracy).toBeNull();
	});

	it("preserves case- and diacritic-insensitive search for English and Slovene lesson titles", () => {
		expect(normalizeLessonTitle("  ŠOLSKE potrebščine  ")).toBe(
			"solske potrebscine",
		);
		expect(normalizeLessonTitle("  CLOTHES ")).toBe("clothes");
		expect(
			normalizeLessonTitle("Števila").includes(
				normalizeLessonTitle("ste"),
			),
		).toBe(true);
	});
});
