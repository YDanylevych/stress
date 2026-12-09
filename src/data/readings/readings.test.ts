import { describe, expect, it } from "vitest";
import { readings, readingsById } from ".";

describe("reading texts", () => {
	it("have unique ids", () => {
		expect(readingsById.size).toBe(readings.length);
	});

	it.each(readings.map((reading) => [reading.id, reading] as const))(
		"%s has valid content",
		(_id, reading) => {
			expect(["B1", "B2"]).toContain(reading.level);
			expect(reading.title.trim()).not.toBe("");
			expect(reading.titleSl.trim()).not.toBe("");
			expect(reading.paragraphs.length).toBeGreaterThan(0);

			// Firestore pravila dovolijo največ 20 vprašanj
			expect(reading.questions.length).toBeGreaterThan(0);
			expect(reading.questions.length).toBeLessThanOrEqual(20);

			const questionIds = reading.questions.map(
				(question) => question.id,
			);
			expect(new Set(questionIds).size).toBe(questionIds.length);

			for (const question of reading.questions) {
				expect(question.options.length).toBeGreaterThanOrEqual(3);
				expect(question.options.length).toBeLessThanOrEqual(4);
				expect(new Set(question.options).size).toBe(
					question.options.length,
				);
				expect(Number.isInteger(question.correctIndex)).toBe(true);
				expect(question.correctIndex).toBeGreaterThanOrEqual(0);
				expect(question.correctIndex).toBeLessThan(
					question.options.length,
				);
				expect(question.explanationSl.trim()).not.toBe("");
			}

			for (const entry of reading.glossary ?? []) {
				expect(entry.en.trim()).not.toBe("");
				expect(entry.sl.trim()).not.toBe("");
			}
		},
	);
});
