import { wordsById } from "../data";
import type { Lesson } from "../models/lesson";
import type { Word } from "../models/word";
import { shuffle } from "../utils/shuffle";

export interface ListeningQuestion {
	word: Word;
	options: Word[];
}

export function supportsContextListening(word: Word): boolean {
	return Boolean(word.definitionEn?.trim() && word.listeningSentence?.trim());
}

export function getListeningWords(lesson: Lesson) {
	const words = [...new Set(lesson.content.wordIds)]
		.map((id) => wordsById.get(id))
		.filter((word): word is Word => word !== undefined);
	const contextCount = words.filter(supportsContextListening).length;
	const imageCount = words.filter(
		(word) => !supportsContextListening(word) && word.imageSrc?.trim(),
	).length;
	return words.filter((word) =>
		supportsContextListening(word)
			? contextCount >= 2
			: Boolean(word.imageSrc?.trim()) && imageCount >= 2,
	);
}

export function createListeningQuestions(lesson: Lesson): ListeningQuestion[] {
	const words = getListeningWords(lesson);
	if (words.length < 2) return [];

	return shuffle(words).map((word) => {
		const contextual = supportsContextListening(word);
		const distractors = words.filter(
			(option) =>
				option.id !== word.id &&
				(contextual
					? supportsContextListening(option)
					: Boolean(option.imageSrc?.trim())),
		);
		return {
			word,
			options: shuffle([word, ...shuffle(distractors).slice(0, 3)]),
		};
	});
}
