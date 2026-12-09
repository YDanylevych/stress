import { createContext, useContext } from "react";
import type { GameResult } from "../models/game";
import type { Mistake, MistakeInput } from "../models/mistake";
import type { ReadingResult } from "../models/reading";
import type { User } from "../models/user";
import type { SaveGameResult } from "../services/progress";

export interface ProgressContextValue {
	user: User | null;
	loading: boolean;
	error: unknown;
	refresh: () => Promise<void>;
	saveGame: (
		lessonId: string,
		result: GameResult,
		attemptId?: string,
	) => Promise<SaveGameResult>;
	loadMistakes: () => Promise<Mistake[]>;
	recordMistakes: (inputs: readonly MistakeInput[]) => Promise<void>;
	resolveMistake: (mistakeId: string) => Promise<void>;
	loadReadingResults: () => Promise<Record<string, ReadingResult>>;
	saveReadingResult: (
		readingId: string,
		correct: number,
		total: number,
	) => Promise<boolean>;
}

export const ProgressContext = createContext<ProgressContextValue | null>(null);

export function useProgress() {
	const progress = useContext(ProgressContext);
	if (!progress) throw new Error("ProgressProvider is required.");
	return progress;
}
