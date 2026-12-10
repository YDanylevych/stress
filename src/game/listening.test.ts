import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Lesson } from "../models/lesson";
import type { Word } from "../models/word";

const { testWords } = vi.hoisted(() => ({
	testWords: new Map<string, Word>(),
}));
vi.mock("../data", () => ({ wordsById: testWords }));

import {
	createListeningQuestions,
	getListeningWords,
	supportsContextListening,
} from "./listening";

function lesson(wordIds: string[]): Lesson {
	return {
		id: "test",
		level: 1,
		order: 1,
		title: "Test",
		titleSl: "Preizkus",
		icon: "",
		content: { wordIds, grammarHints: [], grammar: [] },
	};
}
function addWord(id: string, context: boolean): Word {
	const word: Word = {
		id,
		en: id,
		sl: `sl-${id}`,
		...(context
			? {
					definitionEn: `The meaning of ${id}.`,
					listeningSentence: `We used ${id} during the project.`,
				}
			: { imageSrc: `/images/${id}.svg` }),
	};
	testWords.set(id, word);
	return word;
}

beforeEach(() => testWords.clear());

describe("listening question content", () => {
	it("supports a complete no-image module with sentence audio and English definitions", () => {
		const ids = Array.from(
			{ length: 8 },
			(_, index) => addWord(`term-${index}`, true).id,
		);
		const module = lesson(ids);
		expect(getListeningWords(module)).toHaveLength(8);
		const questions = createListeningQuestions(module);
		expect(questions).toHaveLength(8);
		expect(new Set(questions.map((question) => question.word.id))).toEqual(
			new Set(ids),
		);
		for (const question of questions) {
			expect(question.word.imageSrc).toBeUndefined();
			expect(question.options).toHaveLength(4);
			expect(question.options.every(supportsContextListening)).toBe(true);
			expect(
				new Set(question.options.map((option) => option.id)).size,
			).toBe(4);
			expect(
				question.options.filter(
					(option) => option.id === question.word.id,
				),
			).toHaveLength(1);
		}
	});
	it("preserves image choices for original vocabulary lessons", () => {
		const ids = Array.from(
			{ length: 5 },
			(_, index) => addWord(`legacy-${index}`, false).id,
		);
		const questions = createListeningQuestions(lesson(ids));
		expect(questions).toHaveLength(5);
		for (const question of questions) {
			expect(supportsContextListening(question.word)).toBe(false);
			expect(question.options).toHaveLength(4);
			expect(
				question.options.every((option) => Boolean(option.imageSrc)),
			).toBe(true);
		}
	});
	it("keeps definition choices and image choices compatible in a mixed lesson", () => {
		const ids = ["context-a", "context-b", "context-c", "context-d"].map(
			(id) => addWord(id, true).id,
		);
		ids.push(...["image-a", "image-b"].map((id) => addWord(id, false).id));
		const questions = createListeningQuestions(lesson(ids));
		expect(questions).toHaveLength(6);
		for (const question of questions) {
			if (supportsContextListening(question.word))
				expect(question.options.every(supportsContextListening)).toBe(
					true,
				);
			else
				expect(
					question.options.every((option) =>
						Boolean(option.imageSrc),
					),
				).toBe(true);
		}
	});
	it("ignores missing words, duplicate ids and incomplete contextual content", () => {
		const first = addWord("first", true);
		const second = addWord("second", true);
		testWords.set("incomplete", {
			id: "incomplete",
			en: "incomplete",
			sl: "nepopoln",
			definitionEn: "A meaning without a recorded sentence.",
		});
		const words = getListeningWords(
			lesson([first.id, second.id, first.id, "missing", "incomplete"]),
		);
		expect(words.map((word) => word.id)).toEqual([first.id, second.id]);
		expect(
			supportsContextListening({ ...first, listeningSentence: " " }),
		).toBe(false);
	});
	it("does not offer an unanswerable one-choice context question", () => {
		const context = addWord("only-context", true);
		const first = addWord("legacy-a", false);
		const second = addWord("legacy-b", false);
		const questions = createListeningQuestions(
			lesson([context.id, first.id, second.id]),
		);
		expect(questions).toHaveLength(2);
		expect(
			questions.every((question) => question.options.length === 2),
		).toBe(true);
		expect(createListeningQuestions(lesson([context.id]))).toEqual([]);
	});
});
