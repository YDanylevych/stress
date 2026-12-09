import { lessonsById, wordsById } from "../data";
import type { GrammarPractice } from "../models/grammar";
import type { Lesson } from "../models/lesson";
import type { Mistake } from "../models/mistake";
import type { Word } from "../models/word";

// Največ toliko napak v enem krogu ponavljanja
export const REVIEW_ROUND_SIZE = 10;

export type MistakeDetails =
	| { mistake: Mistake; lesson: Lesson; kind: "word"; word: Word }
	| {
			mistake: Mistake;
			lesson: Lesson;
			kind: "grammar";
			question: GrammarPractice;
	  };

// Poveže shranjeno napako z besedo ali vajo iz vsebine aplikacije
export function getMistakeDetails(mistake: Mistake): MistakeDetails | null {
	const lesson = lessonsById.get(mistake.lessonId);
	if (!lesson) return null;
	if (mistake.kind === "word") {
		const word = wordsById.get(mistake.itemId);
		return word ? { mistake, lesson, kind: "word", word } : null;
	}
	const question = lesson.content.grammar.find(
		(item) => item.id === mistake.itemId,
	);
	return question ? { mistake, lesson, kind: "grammar", question } : null;
}

// Pri tipkanju ne štejejo velike črke, presledki na robovih in dvojni presledki
export function normalizeAnswer(answer: string): string {
	return answer
		.normalize("NFC")
		.trim()
		.replace(/\s+/g, " ")
		.replace(/[’‘]/g, "'")
		.toLowerCase();
}

export function isTypedAnswerCorrect(typed: string, expected: string): boolean {
	const normalized = normalizeAnswer(typed);
	return normalized.length > 0 && normalized === normalizeAnswer(expected);
}

export function getReviewRound(
	mistakes: readonly Mistake[],
	size: number = REVIEW_ROUND_SIZE,
): MistakeDetails[] {
	return mistakes
		.map(getMistakeDetails)
		.filter((details): details is MistakeDetails => details !== null)
		.slice(0, size);
}
