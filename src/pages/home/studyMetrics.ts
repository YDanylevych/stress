import { REQUIRED_GAMES } from "../../models/game";
import type { Lesson } from "../../models/lesson";
import type { LessonProgress } from "../../models/user";
import type { Reading, ReadingResult } from "../../models/reading";
import { getLessonProgression } from "../../game/progression";

export function summarizePractice(
	lessons: readonly Lesson[],
	progress: Readonly<Record<string, LessonProgress>>,
) {
	const progression = getLessonProgression(lessons, progress);
	let completedActivities = 0;
	let correct = 0;
	let total = 0;
	for (const lesson of lessons) {
		for (const kind of REQUIRED_GAMES) {
			const result = progress[lesson.id]?.games?.[kind];
			if (!result || result.gameType !== kind) continue;
			completedActivities += 1;
			if (result.gameType === "memory") continue;
			if (
				Number.isInteger(result.totalItems) &&
				result.totalItems > 0 &&
				Number.isInteger(result.firstTryCorrect) &&
				result.firstTryCorrect >= 0 &&
				result.firstTryCorrect <= result.totalItems
			) {
				correct += result.firstTryCorrect;
				total += result.totalItems;
			}
		}
	}
	return {
		progression,
		completedLessons: progression.filter((entry) => entry.status === "done")
			.length,
		completedActivities,
		totalActivities: lessons.length * REQUIRED_GAMES.length,
		correct,
		total,
		accuracy: total > 0 ? Math.round((correct / total) * 100) : null,
		nextLesson: progression.find((entry) => entry.status === "current")
			?.lesson,
	};
}

export function summarizeReadings(
	readings: readonly Reading[],
	results: Readonly<Record<string, ReadingResult>>,
) {
	const completed = readings.flatMap((reading) => {
		const result = results[reading.id];
		return result &&
			Number.isInteger(result.correct) &&
			Number.isInteger(result.total) &&
			result.total === reading.questions.length &&
			result.total > 0 &&
			result.correct >= 0 &&
			result.correct <= result.total
			? [{ reading, result }]
			: [];
	});
	const correct = completed.reduce(
		(sum, item) => sum + item.result.correct,
		0,
	);
	const total = completed.reduce((sum, item) => sum + item.result.total, 0);
	return {
		completed,
		correct,
		total,
		accuracy: total > 0 ? Math.round((correct / total) * 100) : null,
		nextReading: readings.find(
			(reading) =>
				!completed.some((item) => item.reading.id === reading.id),
		),
	};
}

export function normalizeLessonTitle(value: string) {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.trim()
		.toLowerCase();
}
