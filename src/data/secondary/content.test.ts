import { describe, expect, it } from "vitest";
import { secondaryLessons, secondaryWords } from ".";
import { allLessons, legacyLessons, lessons, lessonsById } from "../lessons";
import { legacyWords, words, wordsById } from "../words";
import { getMistakeDetails } from "../../game/mistakes";
import { getMistakeId } from "../../models/mistake";

describe("secondary-school content and historical compatibility", () => {
	it("makes four new modules available without reusing historical lesson IDs", () => {
		expect(lessons).toHaveLength(4);
		expect(legacyLessons).toHaveLength(12);
		expect(allLessons).toHaveLength(16);
		expect(lessonsById.size).toBe(allLessons.length);
		const legacyIds = new Set(legacyLessons.map((lesson) => lesson.id));
		for (const lesson of secondaryLessons) {
			expect(legacyIds.has(lesson.id)).toBe(false);
			expect(lesson.independent).toBe(true);
			expect(["B1", "B2"]).toContain(lesson.cefr);
			expect(lesson.descriptionSl?.trim().length).toBeGreaterThan(30);
		}
	});

	it("keeps old word and grammar IDs meaningful for existing mistakes", () => {
		expect(legacyWords).toHaveLength(98);
		expect(words).toHaveLength(130);
		expect(wordsById.size).toBe(words.length);
		expect(wordsById.get("red")?.en).toBe("red");
		expect(lessonsById.get("numbers")?.content.wordIds).toHaveLength(10);
		for (const legacy of legacyLessons) {
			for (const wordId of legacy.content.wordIds) {
				expect(wordsById.has(wordId)).toBe(true);
			}
		}
		const details = getMistakeDetails({
			id: getMistakeId("grammar", "colours-1"),
			kind: "grammar",
			itemId: "colours-1",
			lessonId: "colours",
			count: 1,
			lastGame: "grammar",
			lastWrongAt: null,
		});
		expect(details?.kind).toBe("grammar");
		if (details?.kind === "grammar") {
			expect(details.question.sentence).toBe("It ___ red.");
			expect(details.question.correctAnswer).toBe("is");
		}
	});

	it("provides distinct word and grammar keys for Firestore mistake records", () => {
		const wordIds = secondaryWords.map((word) => word.id);
		const originalWordIds = new Set(legacyWords.map((word) => word.id));
		expect(new Set(wordIds).size).toBe(32);
		expect(wordIds.every((id) => !originalWordIds.has(id))).toBe(true);
		const grammarIds = allLessons.flatMap((lesson) =>
			lesson.content.grammar.map((question) => question.id),
		);
		expect(new Set(grammarIds).size).toBe(grammarIds.length);
	});

	for (const lesson of secondaryLessons) {
		it(`${lesson.id} supports text matching, definition memory and contextual listening`, () => {
			expect(lesson.content.wordIds).toHaveLength(8);
			expect(new Set(lesson.content.wordIds).size).toBe(8);
			const moduleWords = lesson.content.wordIds.map((id) =>
				wordsById.get(id),
			);
			expect(moduleWords.every(Boolean)).toBe(true);
			const definitions = moduleWords.map((word) => word?.definitionEn);
			expect(new Set(definitions).size).toBe(8);
			for (const word of moduleWords) {
				expect(word?.sl.trim().length).toBeGreaterThan(1);
				expect(word?.definitionEn?.trim().length).toBeGreaterThan(20);
				expect(word?.definitionEn?.toLowerCase()).not.toBe(
					word?.en.toLowerCase(),
				);
				expect(word?.exampleEn?.trim().length).toBeGreaterThan(25);
				expect(word?.exampleEn?.toLowerCase()).toContain(
					word?.en.toLowerCase(),
				);
				const context = word?.listeningSentence?.toLowerCase() ?? "";
				expect(context).toContain(word?.en.toLowerCase());
				// An audio clue should not name a second answer from the same unit.
				for (const other of moduleWords) {
					if (other && other.id !== word?.id)
						expect(context).not.toContain(other.en.toLowerCase());
				}
			}
		});

		it(`${lesson.id} has complete, unambiguous answer data and Slovene grammar support`, () => {
			expect(lesson.content.grammarHints.length).toBeGreaterThanOrEqual(
				2,
			);
			for (const hint of lesson.content.grammarHints) {
				expect(hint.titleSl.trim()).not.toBe("");
				expect(hint.explanationSl.trim().length).toBeGreaterThan(80);
				expect(hint.rows?.length).toBeGreaterThanOrEqual(2);
			}
			expect(lesson.content.grammar).toHaveLength(8);
			for (const question of lesson.content.grammar) {
				expect(question.explanationSl?.trim().length).toBeGreaterThan(
					30,
				);
				expect(question.sentence.match(/___/g)).toHaveLength(1);
				expect(question.options.length).toBeGreaterThanOrEqual(3);
				expect(new Set(question.options).size).toBe(
					question.options.length,
				);
				expect(
					question.options.filter(
						(option) => option === question.correctAnswer,
					),
				).toHaveLength(1);
				expect(
					question.options.every(
						(option) => option.trim().length > 0,
					),
				).toBe(true);
				expect(
					question.sentence.replace("___", question.correctAnswer),
				).not.toContain("___");
			}
		});
	}
});
