import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";
import {
	getExpectedAnswer,
	getReviewRound,
	isTypedAnswerCorrect,
	type MistakeDetails,
} from "../../game/mistakes";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useProgress } from "../../hooks/useProgress";
import { useRecordedAudio } from "../../hooks/useRecordedAudio";
import { getGrammarAudioId } from "../../utils/audio";
import { shuffle } from "../../utils/shuffle";
import "./Mistakes.css";

interface Answer {
	given: string;
	correct: boolean;
	status: "saving" | "saved" | "error";
}

export default function MistakeReview() {
	const { loadMistakes } = useProgress();
	const [round, setRound] = useState(0);
	const [items, setItems] = useState<MistakeDetails[] | null>(null);
	const [status, setStatus] = useState<"loading" | "ready" | "error">(
		"loading",
	);
	useEffect(() => {
		let active = true;
		loadMistakes()
			.then((mistakes) => {
				if (active) {
					setItems(getReviewRound(mistakes));
					setStatus("ready");
				}
			})
			.catch(() => {
				if (active) setStatus("error");
			});
		return () => {
			active = false;
		};
	}, [loadMistakes, round]);
	function reload() {
		setItems(null);
		setStatus("loading");
		setRound((n) => n + 1);
	}
	if (status !== "ready" || !items)
		return (
			<main className="mistakes review">
				<Link className="mistakes__back" to="/napake">
					Moje napake
				</Link>
				<section
					className="mistakes__state"
					role={status === "error" ? "alert" : "status"}
				>
					<h1>
						{status === "error"
							? "Naloge trenutno niso na voljo."
							: "Pripravljamo tvoj krog …"}
					</h1>
					<p>
						{status === "error"
							? "Napak ni bilo mogoče naložiti. Preveri povezavo in poskusi znova."
							: "Izbiramo do 10 nalog iz tvojega osebnega pregleda."}
					</p>
					{status === "error" && (
						<button className="mistakes__button" onClick={reload}>
							Poskusi znova
						</button>
					)}
				</section>
			</main>
		);
	if (items.length === 0)
		return (
			<main className="mistakes review">
				<section className="mistakes__state">
					<p className="mistakes__eyebrow">OSEBNO PONAVLJANJE</p>
					<h1>Trenutno ni nalog za ponavljanje.</h1>
					<p>
						Ko med vajo naletiš na težavo, se naloga shrani v tvoj
						osebni pregled.
					</p>
					<Link
						className="mistakes__button mistakes__button--primary"
						to="/lekcije"
					>
						Odpri lekcije
					</Link>
				</section>
			</main>
		);
	return <ReviewRound key={round} items={items} onReplay={reload} />;
}

function ReviewRound({
	items,
	onReplay,
}: {
	items: MistakeDetails[];
	onReplay: () => void;
}) {
	const { recordMistakes, resolveMistake } = useProgress();
	const { play, stop, error: audioError } = useRecordedAudio();
	const { play: playFeedback, stop: stopFeedback } = useFeedbackAudio();
	const [index, setIndex] = useState(0);
	const [answers, setAnswers] = useState<Answer[]>([]);
	const [typed, setTyped] = useState("");
	const [options] = useState(() =>
		items.map((item) =>
			item.kind === "grammar"
				? shuffle(item.question.options)
				: item.kind === "reading"
					? item.question.options
					: [],
		),
	);
	const submitted = useRef(new Set<number>());
	const inputRef = useRef<HTMLInputElement>(null);
	const nextRef = useRef<HTMLButtonElement>(null);
	const headingRef = useRef<HTMLHeadingElement>(null);
	const finished = index >= items.length;
	const item = finished ? null : items[index];
	const answer: Answer | undefined = answers[index];
	useEffect(() => {
		if (answer) nextRef.current?.focus();
		else if (item?.kind === "word") inputRef.current?.focus();
		else headingRef.current?.focus();
	}, [answer, index, item?.kind]);

	async function submit(given: string) {
		if (!item || submitted.current.has(index)) return;
		submitted.current.add(index);
		const answerIndex = index;
		const correct =
			item.kind === "word"
				? isTypedAnswerCorrect(given, getExpectedAnswer(item))
				: given === getExpectedAnswer(item);
		setAnswers((previous) => [
			...previous,
			{ given, correct, status: "saving" },
		]);
		const audioId =
			item.kind === "word"
				? item.word.id
				: item.kind === "grammar"
					? getGrammarAudioId(item.mistake.lessonId, item.question.id)
					: null;
		playFeedback(correct, audioId ? () => play(audioId) : undefined);
		try {
			if (correct) await resolveMistake(item.mistake.id);
			else
				await recordMistakes([
					{
						kind: item.kind,
						itemId: item.mistake.itemId,
						lessonId: item.mistake.lessonId,
						game: "review",
					},
				]);
			setAnswers((previous) =>
				previous.map((entry, n) =>
					n === answerIndex ? { ...entry, status: "saved" } : entry,
				),
			);
		} catch {
			setAnswers((previous) =>
				previous.map((entry, n) =>
					n === answerIndex ? { ...entry, status: "error" } : entry,
				),
			);
		}
	}
	function handleTyped(event: FormEvent) {
		event.preventDefault();
		if (typed.trim()) void submit(typed);
	}
	function handleNext() {
		if (!answer || answer.status === "saving") return;
		stop();
		stopFeedback();
		setTyped("");
		setIndex((n) => n + 1);
		playFeedback(index + 1 === items.length ? "complete" : "next");
	}

	if (finished) {
		const correct = answers.filter((entry) => entry.correct).length;
		const resolved = answers.filter(
			(entry) => entry.correct && entry.status === "saved",
		).length;
		const failed = answers.filter(
			(entry) => entry.status === "error",
		).length;
		return (
			<main className="mistakes review">
				<section className="review__summary">
					<p className="mistakes__eyebrow">KROG JE KONČAN</p>
					<h1>Še en korak naprej.</h1>
					<p className="review__summary-score">
						{correct}
						<span> / {items.length}</span>
					</p>
					<p>pravilnih odgovorov v tem krogu</p>
					<p className="review__saved-note">
						Potrjeno odstranjenih s seznama: {resolved}.
					</p>
					{failed > 0 ? (
						<p className="review__save-error" role="alert">
							Pri {failed} odgovorih shranjevanje ni potrjeno.
							Osveži seznam napak in preveri njihovo stanje.
						</p>
					) : (
						<p>
							{correct === items.length
								? "Vse naloge v tem krogu so uspešno ponovljene."
								: "Napačno rešene naloge ostanejo za naslednji krog."}
						</p>
					)}
					<div className="mistakes__result-actions">
						<button
							className="mistakes__button mistakes__button--primary"
							onClick={onReplay}
						>
							Nov krog
						</button>
						<Link className="mistakes__button" to="/napake">
							Moje napake
						</Link>
					</div>
				</section>
			</main>
		);
	}
	if (!item) return null;
	const expected = getExpectedAnswer(item);
	const typeLabel =
		item.kind === "word"
			? "BESEDIŠČE"
			: item.kind === "grammar"
				? "SLOVNICA"
				: "BRALNO RAZUMEVANJE";
	return (
		<main className="mistakes review">
			<div className="review__top">
				<Link className="mistakes__back" to="/napake">
					Moje napake
				</Link>
				<span>
					Naloga {index + 1} od {items.length}
				</span>
			</div>
			<section className="review__card">
				<header className="review__header">
					<p className="mistakes__eyebrow">OSEBNO PONAVLJANJE</p>
					<h1>Poglej še enkrat. Poveži znanje.</h1>
					<div
						className="review__progress"
						role="progressbar"
						aria-label="Napredek ponavljanja"
						aria-valuemin={0}
						aria-valuemax={items.length}
						aria-valuenow={answers.length}
					>
						<span
							style={{
								width: `${(answers.length / items.length) * 100}%`,
							}}
						/>
					</div>
				</header>
				<div className="review__meta">
					<span>{typeLabel}</span>
					<span>{item.sourceTitleSl}</span>
					<span>Napaka zabeležena {item.mistake.count}×</span>
				</div>
				{item.kind === "word" ? (
					<form className="review__word" onSubmit={handleTyped}>
						<h2 className="review__prompt">
							Napiši angleški izraz za{" "}
							<strong lang="sl">{item.word.sl}</strong>.
						</h2>
						{item.word.definitionEn && (
							<p className="review__choice-hint" lang="en">
								{item.word.definitionEn}
							</p>
						)}
						<label
							className="review__input-label"
							htmlFor="review-answer"
						>
							Tvoj odgovor
						</label>
						<div className="review__input-row">
							<input
								id="review-answer"
								ref={inputRef}
								className={`review__input${answer ? (answer.correct ? " review__input--correct" : " review__input--wrong") : ""}`}
								lang="en"
								autoComplete="off"
								autoCapitalize="off"
								spellCheck={false}
								value={answer ? answer.given : typed}
								readOnly={answer !== undefined}
								onChange={(event) =>
									setTyped(event.target.value)
								}
							/>
							{!answer && (
								<button
									className="mistakes__button mistakes__button--primary"
									disabled={!typed.trim()}
								>
									Preveri odgovor
								</button>
							)}
						</div>
					</form>
				) : (
					<div className="review__choice">
						<h2
							ref={headingRef}
							tabIndex={-1}
							className="review__question"
							lang="en"
						>
							{item.kind === "reading"
								? item.question.question
								: item.question.sentence.replace(
										"___",
										answer ? expected : "…",
									)}
						</h2>
						<p className="review__choice-hint">
							Izberi en odgovor.
						</p>
						{item.kind === "reading" && (
							<details className="review__source">
								<summary>Pokaži izvirno besedilo</summary>
								<article lang="en">
									<h3>{item.reading.title}</h3>
									{item.reading.paragraphs.map(
										(paragraph, n) => (
											<p key={n}>{paragraph}</p>
										),
									)}
								</article>
							</details>
						)}
						<div
							className="review__options"
							role="group"
							aria-label="Možni odgovori"
						>
							{options[index].map((option) => (
								<button
									key={option}
									type="button"
									className={`review__option${answer && option === expected ? " review__option--correct" : answer?.given === option ? " review__option--wrong" : ""}`}
									disabled={answer !== undefined}
									onClick={() => void submit(option)}
									lang="en"
								>
									{option}
									{answer &&
										(option === expected ||
											option === answer.given) && (
											<span
												aria-label={
													option === expected
														? "Pravilen odgovor"
														: "Napačen odgovor"
												}
											>
												{option === expected
													? "✓"
													: "×"}
											</span>
										)}
								</button>
							))}
						</div>
					</div>
				)}
				{audioError && (
					<p className="review__audio-note" role="status">
						Posnetka ni bilo mogoče predvajati. S ponavljanjem lahko
						nadaljuješ brez zvoka.
					</p>
				)}
				{answer && (
					<div
						className={`review__feedback${answer.correct ? " review__feedback--correct" : ""}`}
						aria-live="polite"
					>
						<h2>
							{answer.correct
								? "Pravilno."
								: "Poglej pravilni odgovor."}
						</h2>
						{!answer.correct && (
							<p lang="en">
								<strong>{expected}</strong>
							</p>
						)}
						{item.kind === "reading" && (
							<p>{item.question.explanationSl}</p>
						)}
						{item.kind === "grammar" &&
							item.question.explanationSl && (
								<p>{item.question.explanationSl}</p>
							)}
						{answer.status === "saving" ? (
							<p role="status">Shranjevanje odgovora …</p>
						) : answer.status === "error" ? (
							<p className="review__save-error" role="alert">
								Sprememba seznama napak ni potrjena. Tvoj
								odgovor je preverjen; shranjeno stanje preveri
								na seznamu napak.
							</p>
						) : (
							<p>
								{answer.correct
									? "Napaka je odstranjena iz tvojega seznama."
									: "Naloga je shranjena za naslednji krog."}
							</p>
						)}
						<button
							ref={nextRef}
							className="mistakes__button mistakes__button--primary"
							disabled={answer.status === "saving"}
							onClick={handleNext}
						>
							{answer.status === "saving"
								? "Počakaj na shranjevanje …"
								: index + 1 === items.length
									? "Poglej rezultat"
									: "Naslednja naloga"}
						</button>
					</div>
				)}
			</section>
		</main>
	);
}
