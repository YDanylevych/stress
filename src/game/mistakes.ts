import { lessonsById, wordsById } from "../data";
import type { GrammarPractice } from "../models/grammar";
import { readingsById } from "../data/readings";
import type { Mistake } from "../models/mistake";
import type { Reading, ReadingQuestion } from "../models/reading";
import type { Word } from "../models/word";

// Največ toliko napak v enem krogu ponavljanja
export const REVIEW_ROUND_SIZE = 10;

interface DetailsBase {
	mistake: Mistake;
	sourceTitleSl: string; // naslov lekcije ali besedila
}

export type MistakeDetails = DetailsBase &
	(
		| { kind: "word"; word: Word }
		| { kind: "grammar"; question: GrammarPractice }
		| { kind: "reading"; reading: Reading; question: ReadingQuestion }
	);

// Poveže shranjeno napako z besedo, vajo ali vprašanjem iz vsebine aplikacije
export function getMistakeDetails(mistake: Mistake): MistakeDetails | null {
	if (mistake.kind === "reading") {
		const reading = readingsById.get(mistake.lessonId);
		const question = reading?.questions.find(
			(item) => `${reading.id}.${item.id}` === mistake.itemId,
		);
		return reading && question
			? {
					mistake,
					sourceTitleSl: reading.titleSl,
					kind: "reading",
					reading,
					question,
				}
			: null;
	}
	const lesson = lessonsById.get(mistake.lessonId);
	if (!lesson) return null;
	const sourceTitleSl = lesson.titleSl;
	if (mistake.kind === "word") {
		const word = wordsById.get(mistake.itemId);
		return word ? { mistake, sourceTitleSl, kind: "word", word } : null;
	}
	const question = lesson.content.grammar.find(
		(item) => item.id === mistake.itemId,
	);
	return question
		? { mistake, sourceTitleSl, kind: "grammar", question }
		: null;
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

// Pravilen odgovor za vsako vrsto napake
export function getExpectedAnswer(item: MistakeDetails): string {
	if (item.kind === "word") return item.word.en;
	if (item.kind === "grammar") return item.question.correctAnswer;
	return item.question.options[item.question.correctIndex];
}
