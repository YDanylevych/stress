import type { Reading } from "../../models/reading";
import { futureJobsReading } from "./future-jobs";
import { gapYearReading } from "./gap-year";
import { interrailReading } from "./interrail";
import { maturaStressReading } from "./matura-stress";
import { screenTimeReading } from "./screen-time";

// Nova besedila dodaš tukaj (vsako v svoji datoteki)
export const readings: Reading[] = [
	screenTimeReading,
	interrailReading,
	maturaStressReading,
	gapYearReading,
	futureJobsReading,
];

export const readingsById = new Map<string, Reading>(
	readings.map((reading) => [reading.id, reading]),
);
