import {
	collection,
	deleteDoc,
	doc,
	getDocsFromServer,
	increment,
	serverTimestamp,
	Timestamp,
	writeBatch,
	type DocumentData,
	type Firestore,
} from "firebase/firestore";
import { lessonsById, wordsById } from "../data";
import { readingsById } from "../data/readings";
import {
	getMistakeId,
	type Mistake,
	type MistakeInput,
	type MistakeKind,
} from "../models/mistake";

const GAMES = [
	"memory",
	"matching",
	"grammar",
	"listening",
	"review",
	"reading",
] as const;
const KINDS = ["word", "grammar", "reading"] as const;

// Napaka obstaja le, če beseda ali vaja še obstaja v vsebini aplikacije
export function isKnownMistakeItem(
	kind: MistakeKind,
	itemId: string,
	lessonId: string,
): boolean {
	if (kind === "reading") {
		const reading = readingsById.get(lessonId);
		return (
			reading !== undefined &&
			reading.questions.some(
				(question) => `${reading.id}.${question.id}` === itemId,
			)
		);
	}
	const lesson = lessonsById.get(lessonId);
	if (!lesson) return false;
	return kind === "word"
		? wordsById.has(itemId) && lesson.content.wordIds.includes(itemId)
		: lesson.content.grammar.some((question) => question.id === itemId);
}

function parseMistake(id: string, data: DocumentData): Mistake | null {
	const { kind, itemId, lessonId, count, lastGame, lastWrongAt } = data;
	if (
		!KINDS.includes(kind) ||
		typeof itemId !== "string" ||
		typeof lessonId !== "string" ||
		!Number.isInteger(count) ||
		count < 1 ||
		!GAMES.includes(lastGame) ||
		!isKnownMistakeItem(kind, itemId, lessonId)
	) {
		return null;
	}
	return {
		id,
		kind,
		itemId,
		lessonId,
		count,
		lastGame,
		lastWrongAt:
			lastWrongAt instanceof Timestamp
				? lastWrongAt.toDate().toISOString()
				: null,
	};
}

// Napake razvrsti od najpogostejše do najredkejše, nato po zadnji napaki
export function sortMistakes(mistakes: readonly Mistake[]): Mistake[] {
	return [...mistakes].sort(
		(a, b) =>
			b.count - a.count ||
			(b.lastWrongAt ?? "").localeCompare(a.lastWrongAt ?? ""),
	);
}

export async function loadMistakes(
	db: Firestore,
	userId: string,
): Promise<Mistake[]> {
	const snapshot = await getDocsFromServer(
		collection(db, "users", userId, "mistakes"),
	);
	return sortMistakes(
		snapshot.docs
			.map((document) => parseMistake(document.id, document.data()))
			.filter((mistake): mistake is Mistake => mistake !== null),
	);
}

// Vsako napačno odgovorjeno besedo ali vajo shrani oziroma poveča števec
export async function recordMistakes(
	db: Firestore,
	userId: string,
	inputs: readonly MistakeInput[],
): Promise<void> {
	const unique = new Map<string, MistakeInput>();
	for (const input of inputs) {
		if (!isKnownMistakeItem(input.kind, input.itemId, input.lessonId)) {
			continue;
		}
		unique.set(getMistakeId(input.kind, input.itemId), input);
	}
	if (unique.size === 0) return;

	const batch = writeBatch(db);
	for (const [id, input] of unique) {
		batch.set(
			doc(db, "users", userId, "mistakes", id),
			{
				kind: input.kind,
				itemId: input.itemId,
				lessonId: input.lessonId,
				count: increment(1),
				lastGame: input.game,
				lastWrongAt: serverTimestamp(),
			},
			{ merge: true },
		);
	}
	await batch.commit();
}

// Pravilno ponovljena napaka se odstrani s seznama
export async function resolveMistake(
	db: Firestore,
	userId: string,
	mistakeId: string,
): Promise<void> {
	await deleteDoc(doc(db, "users", userId, "mistakes", mistakeId));
}
