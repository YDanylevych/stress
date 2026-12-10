import { describe, expect, it } from "vitest";
import {
	buildFinalTestQuestions,
	evaluateFinalTest,
	formatElapsedTime,
	getReadinessLabelSl,
} from "./finalTest";

function createSeededRng(seed = 42) {
	let state = seed;
	return () => {
		state = (state * 1664525 + 1013904223) % 4294967296;
		return state / 4294967296;
	};
}

describe("buildFinalTestQuestions", () => {
	it("builds 12 balanced questions with valid options and explanations by default", () => {
		const questions = buildFinalTestQuestions({ rng: createSeededRng(1) });
		expect(questions).toHaveLength(12);

		const ids = new Set(questions.map((q) => q.id));
		expect(ids.size).toBe(12);

		const grammarCount = questions.filter(
			(q) => q.kind === "grammar",
		).length;
		const vocabCount = questions.filter((q) => q.kind === "vocab").length;
		expect(grammarCount).toBe(6);
		expect(vocabCount).toBe(6);

		for (const question of questions) {
			expect(question.options).toContain(question.correctAnswer);
			expect(question.options.length).toBeGreaterThanOrEqual(3);
			expect(question.explanationSl.length).toBeGreaterThan(0);
		}
	});

	it("supports 10 and 15 question lengths", () => {
		expect(
			buildFinalTestQuestions({ count: 10, rng: createSeededRng(2) }),
		).toHaveLength(10);
		expect(
			buildFinalTestQuestions({ count: 15, rng: createSeededRng(3) }),
		).toHaveLength(15);
	});

	it("filters questions to a single secondary module when moduleId is set", () => {
		const questions = buildFinalTestQuestions({
			count: 10,
			moduleId: "technology-b1",
			rng: createSeededRng(4),
		});
		expect(questions).toHaveLength(10);
		expect(questions.every((q) => q.lessonId === "technology-b1")).toBe(
			true,
		);
	});

	it("clamps requested question counts safely", () => {
		const singleModuleMax = buildFinalTestQuestions({
			count: 999,
			moduleId: "travel-b1",
			rng: createSeededRng(5),
		});
		expect(singleModuleMax).toHaveLength(16);
		expect(buildFinalTestQuestions({ count: 0 })).toHaveLength(0);
	});
});

describe("evaluateFinalTest", () => {
	it("computes score, percentage, unanswered count and per-module breakdown", () => {
		const questions = buildFinalTestQuestions({
			count: 10,
			rng: createSeededRng(10),
		});
		const answers: Record<string, string> = {};
		questions.forEach((question, index) => {
			if (index < 7) {
				answers[question.id] = question.correctAnswer;
			} else if (index < 9) {
				const wrongOption = question.options.find(
					(opt) => opt !== question.correctAnswer,
				);
				answers[question.id] = wrongOption ?? "__wrong__";
			}
		});

		const summary = evaluateFinalTest(questions, answers);
		expect(summary.total).toBe(10);
		expect(summary.correctCount).toBe(7);
		expect(summary.wrongCount).toBe(3);
		expect(summary.unansweredCount).toBe(1);
		expect(summary.percentage).toBe(70);

		const moduleTotals = summary.byModule.reduce(
			(sum, mod) => sum + mod.total,
			0,
		);
		const moduleCorrect = summary.byModule.reduce(
			(sum, mod) => sum + mod.correct,
			0,
		);
		expect(moduleTotals).toBe(10);
		expect(moduleCorrect).toBe(7);
	});

	it("handles an empty question list safely", () => {
		const summary = evaluateFinalTest([], {});
		expect(summary.total).toBe(0);
		expect(summary.correctCount).toBe(0);
		expect(summary.percentage).toBe(0);
		expect(summary.byModule).toEqual([]);
	});
});

describe("getReadinessLabelSl", () => {
	it("returns distinct feedback thresholds for B1-B2 readiness", () => {
		expect(getReadinessLabelSl(90)).toContain("Odlična");
		expect(getReadinessLabelSl(75)).toContain("Dobra osnova");
		expect(getReadinessLabelSl(50)).toContain("Priporočamo dodatno");
	});
});

describe("formatElapsedTime", () => {
	it("formats seconds as MM:SS and clamps negative values", () => {
		expect(formatElapsedTime(0)).toBe("00:00");
		expect(formatElapsedTime(-5)).toBe("00:00");
		expect(formatElapsedTime(65)).toBe("01:05");
		expect(formatElapsedTime(600)).toBe("10:00");
	});
});
