import type { GrammarHint, GrammarPractice } from "./grammar";

export type LevelId = 1 | 2 | 3;

export interface Level {
	id: LevelId;
	titleSl: string;
	descriptionSl: string;
}

export interface LessonContent {
	wordIds: string[]; // vocabulary IDs used by the lesson's practice activities
	grammarHints: GrammarHint[]; // short explanation before the lesson, can be empty
	grammar: GrammarPractice[]; // one or more grammar exercises
}

export interface Lesson {
	id: string;
	level: LevelId;
	order: number;

	title: string;
	titleSl: string;
	cefr?: "B1" | "B2";
	descriptionSl?: string;
	independent?: boolean;

	icon: string;
	content: LessonContent;
}
