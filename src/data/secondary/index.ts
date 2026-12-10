import type { Lesson } from "../../models/lesson";
import { technologyLesson } from "./technology";
import { travelLesson } from "./travel";
import { careersLesson } from "./careers";
import { examsLesson } from "./exams";

export { secondaryWords } from "./words";

// CEFR labels describe intended practice difficulty, not a certified assessment.
export const secondaryLevelNoteSl =
	"Oznaki B1 in B2 označujeta načrtovano zahtevnost vaj, ne potrjene jezikovne ravni uporabnika.";

export const secondaryLessons: Lesson[] = [
	technologyLesson,
	travelLesson,
	careersLesson,
	examsLesson,
];
