import {
	collection,
	doc,
	getDocsFromServer,
	runTransaction,
	serverTimestamp,
	Timestamp,
	type Firestore,
} from "firebase/firestore";
import { readingsById } from "../data/readings";
import type { ReadingResult } from "../models/reading";

export async function loadReadingResults(
	db: Firestore,
	userId: string,
): Promise<Record<string, ReadingResult>> {
	const snapshot = await getDocsFromServer(
		collection(db, "users", userId, "readings"),
	);
	const results: Record<string, ReadingResult> = {};
	for (const document of snapshot.docs) {
		const { correct, total, completedAt } = document.data();
		if (
			!readingsById.has(document.id) ||
			!Number.isInteger(correct) ||
			!Number.isInteger(total)
		) {
			continue;
		}
		results[document.id] = {
			correct,
			total,
			completedAt:
				completedAt instanceof Timestamp
					? completedAt.toDate().toISOString()
					: null,
		};
	}
	return results;
}

// Shrani rezultat, če je boljši od dosedanjega. Vrne true, če je nov najboljši.
export async function saveReadingResult(
	db: Firestore,
	userId: string,
	readingId: string,
	correct: number,
	total: number,
): Promise<boolean> {
	const reading = readingsById.get(readingId);
	if (!reading || total !== reading.questions.length) {
		throw new Error("Unknown reading.");
	}
	if (!Number.isInteger(correct) || correct < 0 || correct > total) {
		throw new Error("Invalid reading result.");
	}
	const reference = doc(db, "users", userId, "readings", readingId);
	return runTransaction(db, async (transaction) => {
		const snapshot = await transaction.get(reference);
		const previous = snapshot.data()?.correct;
		if (
			snapshot.exists() &&
			Number.isInteger(previous) &&
			previous >= correct
		) {
			return false;
		}
		transaction.set(reference, {
			correct,
			total,
			completedAt: serverTimestamp(),
		});
		return true;
	});
}
