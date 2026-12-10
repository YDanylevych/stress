import type { Lesson } from "../../models/lesson";
import { secondaryLessons } from "../secondary";

import { coloursLesson } from "./colours";
import { numbersLesson } from "./numbers";
import { schoolThingsLesson } from "./school-things";
import { clothesLesson } from "./clothes";
import { myFamilyLesson } from "./my-family";
import { myBodyLesson } from "./my-body";
import { foodLesson } from "./food";
import { freeTimeLesson } from "./free-time";
import { schoolDayLesson } from "./school-day";
import { mealTimesLesson } from "./meal-times";
import { wildAnimalsLesson } from "./wild-animals";
import { monthsAndFestivalsLesson } from "./months-and-festivals";

export const legacyLessons: Lesson[] = [
	coloursLesson,
	numbersLesson,
	schoolThingsLesson,
	clothesLesson,
	myFamilyLesson,
	myBodyLesson,
	foodLesson,
	freeTimeLesson,
	schoolDayLesson,
	mealTimesLesson,
	wildAnimalsLesson,
	monthsAndFestivalsLesson,
];

// Vrstni red določata level in order, ne vrstni red v zgornjem seznamu.
// Vse strani (zemljevid, številka lekcije …) uporabljajo ta razvrščeni seznam.
export const lessons: Lesson[] = [...secondaryLessons].sort(
	(a, b) => a.level - b.level || a.order - b.order,
);

// Keep historical IDs available for saved progress, old links and mistake review.
export const allLessons: Lesson[] = [...lessons, ...legacyLessons];

export const lessonsById = new Map<string, Lesson>(
	allLessons.map((lesson) => [lesson.id, lesson]),
);
