import { useEffect, useRef, useState } from "react";
import { useProgress } from "./useProgress";
import type { Mistake } from "../models/mistake";
import type { ReadingResult } from "../models/reading";

export type StudyResource<T> =
	{ status: "loading" } | { status: "error" } | { status: "ready"; data: T };

interface AccountResource<T> {
	userId: string;
	attempt: number;
	resource: StudyResource<T>;
}

const LOADING = { status: "loading" } as const;

// Read the existing Firebase-backed services without turning failed requests into zeros.
export function useStudySummary() {
	const { user, loadMistakes, loadReadingResults } = useProgress();
	const userId = user?.id ?? "";
	const [attempt, setAttempt] = useState(0);
	const [readingState, setReadingState] = useState<
		AccountResource<Record<string, ReadingResult>> | undefined
	>();
	const [mistakeState, setMistakeState] = useState<
		AccountResource<Mistake[]> | undefined
	>();
	const requestVersion = useRef(0);

	useEffect(() => {
		if (!userId) return;
		let active = true;
		const version = ++requestVersion.current;
		const isCurrent = () => active && version === requestVersion.current;

		void loadReadingResults().then(
			(data) => {
				if (isCurrent())
					setReadingState({
						userId,
						attempt,
						resource: { status: "ready", data },
					});
			},
			() => {
				if (isCurrent())
					setReadingState({
						userId,
						attempt,
						resource: { status: "error" },
					});
			},
		);
		void loadMistakes().then(
			(data) => {
				if (isCurrent())
					setMistakeState({
						userId,
						attempt,
						resource: { status: "ready", data },
					});
			},
			() => {
				if (isCurrent())
					setMistakeState({
						userId,
						attempt,
						resource: { status: "error" },
					});
			},
		);
		return () => {
			active = false;
		};
	}, [userId, attempt, loadReadingResults, loadMistakes]);

	const readingResource =
		readingState?.userId === userId && readingState.attempt === attempt
			? readingState.resource
			: LOADING;
	const mistakeResource =
		mistakeState?.userId === userId && mistakeState.attempt === attempt
			? mistakeState.resource
			: LOADING;

	return {
		readingResource,
		mistakeResource,
		retry: () => setAttempt((value) => value + 1),
	};
}
