// Bralno razumevanje: kratko besedilo z vprašanji izbirnega tipa

export type ReadingLevel = "B1" | "B2";

export interface ReadingQuestion {
	id: string; // enoličen znotraj besedila, npr. "q1"
	question: string; // v angleščini
	options: string[]; // 3 ali 4 možnosti
	correctIndex: number; // indeks pravilne možnosti
	explanationSl: string; // zakaj je odgovor pravilen, z oporo v besedilu
}

export interface Reading {
	id: string;
	title: string;
	titleSl: string;
	topic: string; // tema mature, npr. "Technology"
	level: ReadingLevel;
	paragraphs: string[];
	glossary?: { en: string; sl: string }[]; // težje besede iz besedila
	questions: ReadingQuestion[];
}

// Shranjeno v users/{uid}/readings/{readingId}: najboljši rezultat
export interface ReadingResult {
	correct: number;
	total: number;
	completedAt: string | null;
}
