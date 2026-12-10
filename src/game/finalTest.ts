import { secondaryLessons, secondaryWords } from "../data/secondary";
import type { Lesson } from "../models/lesson";
import type { Word } from "../models/word";

export type FinalTestQuestionKind = "grammar" | "vocab";

export interface FinalTestQuestion {
	id: string;
	kind: FinalTestQuestionKind;
	lessonId: string;
	moduleTitle: string;
	moduleTitleSl: string;
	cefr: string;
	promptLabelSl: string;
	prompt: string;
	clueEn?: string;
	options: string[];
	correctAnswer: string;
	explanationSl: string;
}

export interface BuildFinalTestOptions {
	count?: number;
	moduleId?: string;
	rng?: () => number;
}

export interface FinalTestReviewItem {
	question: FinalTestQuestion;
	selectedAnswer: string | null;
	isCorrect: boolean;
}

export interface ModuleScoreBreakdown {
	lessonId: string;
	moduleTitle: string;
	cefr: string;
	correct: number;
	total: number;
}

export interface FinalTestSummary {
	total: number;
	correctCount: number;
	wrongCount: number;
	unansweredCount: number;
	percentage: number;
	readinessLabelSl: string;
	byModule: ModuleScoreBreakdown[];
	items: FinalTestReviewItem[];
}

const wordsById = new Map<string, Word>(
	secondaryWords.map((word) => [word.id, word]),
);

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
	const result = [...items];
	for (let i = result.length - 1; i > 0; i -= 1) {
		const j = Math.floor(rng() * (i + 1));
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
}

function buildVocabQuestion(
	lesson: Lesson,
	word: Word,
	rng: () => number,
): FinalTestQuestion {
	const distractors = shuffle(
		secondaryWords.filter((candidate) => candidate.id !== word.id),
		rng,
	)
		.slice(0, 3)
		.map((candidate) => candidate.en);

	return {
		id: `vocab-${word.id}`,
		kind: "vocab",
		lessonId: lesson.id,
		moduleTitle: lesson.title,
		moduleTitleSl: lesson.titleSl,
		cefr: lesson.cefr ?? "B1",
		promptLabelSl: "Izberi ustrezni angleški izraz za slovenski prevod",
		prompt: word.sl,
		clueEn: word.definitionEn,
		options: shuffle([word.en, ...distractors], rng),
		correctAnswer: word.en,
		explanationSl:
			`Pravilni izraz je »${word.en}« (${word.sl}). Primer rabe: ${word.exampleEn ?? ""}`.trim(),
	};
}

function buildGrammarQuestionsForLesson(
	lesson: Lesson,
	rng: () => number,
): FinalTestQuestion[] {
	return lesson.content.grammar.map((item) => ({
		id: `grammar-${item.id}`,
		kind: "grammar",
		lessonId: lesson.id,
		moduleTitle: lesson.title,
		moduleTitleSl: lesson.titleSl,
		cefr: lesson.cefr ?? "B1",
		promptLabelSl: "Dopolni stavek z ustrezno slovnično obliko",
		prompt: item.sentence,
		options: shuffle(item.options, rng),
		correctAnswer: item.correctAnswer,
		explanationSl:
			item.explanationSl ??
			`Pravilni odgovor v tem kontekstu je »${item.correctAnswer}«.`,
	}));
}

export function buildFinalTestQuestions(
	options: BuildFinalTestOptions = {},
): FinalTestQuestion[] {
	const { count = 12, moduleId = "all", rng = Math.random } = options;

	const selectedLessons =
		moduleId === "all"
			? secondaryLessons
			: secondaryLessons.filter((lesson) => lesson.id === moduleId);

	const grammarPool: FinalTestQuestion[] = [];
	const vocabPool: FinalTestQuestion[] = [];

	for (const lesson of selectedLessons) {
		grammarPool.push(...buildGrammarQuestionsForLesson(lesson, rng));
		for (const wordId of lesson.content.wordIds) {
			const word = wordsById.get(wordId);
			if (word) {
				vocabPool.push(buildVocabQuestion(lesson, word, rng));
			}
		}
	}

	const shuffledGrammar = shuffle(grammarPool, rng);
	const shuffledVocab = shuffle(vocabPool, rng);

	const totalAvailable = shuffledGrammar.length + shuffledVocab.length;
	const targetCount = Math.max(0, Math.min(count, totalAvailable));

	const grammarTarget = Math.min(
		Math.ceil(targetCount / 2),
		shuffledGrammar.length,
	);
	const vocabTarget = Math.min(
		targetCount - grammarTarget,
		shuffledVocab.length,
	);

	const picked: FinalTestQuestion[] = [
		...shuffledGrammar.slice(0, grammarTarget),
		...shuffledVocab.slice(0, vocabTarget),
	];

	if (picked.length < targetCount) {
		const remaining = [
			...shuffledGrammar.slice(grammarTarget),
			...shuffledVocab.slice(vocabTarget),
		];
		picked.push(...remaining.slice(0, targetCount - picked.length));
	}

	return shuffle(picked, rng);
}

export function getReadinessLabelSl(percentage: number): string {
	if (percentage >= 85) {
		return "Odlična pripravljenost na ravni B1–B2.";
	}
	if (percentage >= 70) {
		return "Dobra osnova; priporočamo kratek pregled napačnih odgovorov.";
	}
	return "Priporočamo dodatno utrjevanje izbranih modulov in ponovitev napak.";
}

export function evaluateFinalTest(
	questions: readonly FinalTestQuestion[],
	answers: Readonly<Record<string, string>>,
): FinalTestSummary {
	const items: FinalTestReviewItem[] = questions.map((question) => {
		const selectedAnswer = answers[question.id] ?? null;
		const isCorrect =
			selectedAnswer !== null &&
			selectedAnswer === question.correctAnswer;
		return { question, selectedAnswer, isCorrect };
	});

	const total = items.length;
	const correctCount = items.filter((item) => item.isCorrect).length;
	const unansweredCount = items.filter(
		(item) => item.selectedAnswer === null,
	).length;
	const wrongCount = total - correctCount;
	const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

	const moduleMap = new Map<string, ModuleScoreBreakdown>();
	for (const item of items) {
		const existing = moduleMap.get(item.question.lessonId) ?? {
			lessonId: item.question.lessonId,
			moduleTitle: item.question.moduleTitle,
			cefr: item.question.cefr,
			correct: 0,
			total: 0,
		};
		existing.total += 1;
		if (item.isCorrect) existing.correct += 1;
		moduleMap.set(item.question.lessonId, existing);
	}

	return {
		total,
		correctCount,
		wrongCount,
		unansweredCount,
		percentage,
		readinessLabelSl: getReadinessLabelSl(percentage),
		byModule: [...moduleMap.values()],
		items,
	};
}

export function formatElapsedTime(seconds: number): string {
	const safeSeconds = Math.max(0, Math.floor(seconds));
	const mins = Math.floor(safeSeconds / 60);
	const secs = safeSeconds % 60;
	return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
