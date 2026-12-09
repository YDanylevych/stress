import type { GameType } from "./game";

// Vrsta napake: beseda (Poveži, Poslušaj) ali slovnična vaja (Dopolni stavek)
export type MistakeKind = "word" | "grammar";

// Shranjeno v users/{uid}/mistakes/{kind}_{itemId}
export interface Mistake {
	id: string;
	kind: MistakeKind;
	itemId: string; // id besede ali slovnične vaje
	lessonId: string;
	count: number; // kolikokrat je bil odgovor napačen
	lastGame: GameType | "review";
	lastWrongAt: string | null; // ISO datum zadnje napake
}

export interface MistakeInput {
	kind: MistakeKind;
	itemId: string;
	lessonId: string;
	game: GameType | "review";
}

export function getMistakeId(kind: MistakeKind, itemId: string): string {
	return `${kind}_${itemId}`;
}
