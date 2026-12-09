import type { Reading } from "../../models/reading";
import { gapYearReading } from "./gap-year";
import { screenTimeReading } from "./screen-time";

// Nova besedila dodaš tukaj (vsako v svoji datoteki)
export const readings: Reading[] = [screenTimeReading, gapYearReading];

export const readingsById = new Map<string, Reading>(
	readings.map((reading) => [reading.id, reading]),
);
