import type { GameType } from "./game";

export type MistakeGame = GameType | "review" | "reading";

// Vrsta napake: beseda (Poveži, Poslušaj), slovnična vaja (Dopolni stavek)
// ali vprašanje bralnega razumevanja
export type MistakeKind = "word" | "grammar" | "reading";

// Shranjeno v users/{uid}/mistakes/{kind}_{itemId}
export interface Mistake {
	id: string;
	kind: MistakeKind;
	itemId: string; // id besede, slovnične vaje ali "besedilo.vprašanje"
	lessonId: string; // id lekcije ali besedila
	count: number; // kolikokrat je bil odgovor napačen
	lastGame: MistakeGame;
	lastWrongAt: string | null; // ISO datum zadnje napake
}

export interface MistakeInput {
	kind: MistakeKind;
	itemId: string;
	lessonId: string;
	game: MistakeGame;
}

export function getMistakeId(kind: MistakeKind, itemId: string): string {
	return `${kind}_${itemId}`;
}
