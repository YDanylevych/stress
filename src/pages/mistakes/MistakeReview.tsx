import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import GameHeader from "../../components/game/GameHeader";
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
import "../../components/game/Game.css";
import "../games/FillGame.css";
import "./Mistakes.css";
import "../reading/Reading.css";

interface Answer {
	given: string;
	correct: boolean;
}

// Ponavljanje napak: besedo je treba vtipkati, pri slovnici izbrati pravo obliko.
// Vsaka napaka ima en poskus; pravilen odgovor jo odstrani s seznama.
function MistakeReview() {
	const navigate = useNavigate();
	const { loadMistakes } = useProgress();
	const [round, setRound] = useState(0);
	const [items, setItems] = useState<MistakeDetails[] | null>(null);
	const [error, setError] = useState(false);

	useEffect(() => {
		let active = true;
		loadMistakes()
			.then((mistakes) => {
				if (active) setItems(getReviewRound(mistakes));
			})
			.catch(() => {
				if (active) setError(true);
			});
		return () => {
			active = false;
		};
	}, [loadMistakes, round]);

	if (error) {
		return (
			<main className="game-screen">
				<p className="auth-error" role="alert">
					Napak ni bilo mogoče naložiti.
				</p>
				<button
					type="button"
					className="game-retry"
					onClick={() => navigate("/napake")}
				>
					Nazaj na napake
				</button>
			</main>
		);
	}

	if (items === null) {
		return (
			<main className="game-screen">
				<p role="status">Nalaganje napak…</p>
			</main>
		);
	}

	if (items.length === 0) {
		return (
			<main className="game-screen">
				<section className="game-result">
					<h1 className="game-result__title">
						Ni napak za ponavljanje
					</h1>
					<p className="game-result__score">
						Ko se pri igri zmotiš, se beseda pojavi tukaj.
					</p>
					<button
						type="button"
						className="game-result__back"
						onClick={() => navigate("/")}
					>
						Na učno pot
					</button>
				</section>
			</main>
		);
	}

	return (
		<ReviewRound
			key={round}
			items={items}
			onReplay={() => {
				setItems(null);
				setRound((r) => r + 1);
			}}
		/>
	);
}

interface ReviewRoundProps {
	items: MistakeDetails[];
	onReplay: () => void;
}

function ReviewRound({ items, onReplay }: ReviewRoundProps) {
	const navigate = useNavigate();
	const { recordMistakes, resolveMistake } = useProgress();
	const { play, stop } = useRecordedAudio();
	const { play: playFeedback, stop: stopFeedback } = useFeedbackAudio();
	const [index, setIndex] = useState(0);
	const [answers, setAnswers] = useState<Answer[]>([]);
	const [typed, setTyped] = useState("");
	const [saveFailed, setSaveFailed] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const nextRef = useRef<HTMLButtonElement>(null);
	const [options] = useState(() =>
		items.map((item) =>
			item.kind === "grammar"
				? shuffle(item.question.options)
				: item.kind === "reading"
					? item.question.options
					: [],
		),
	);

	const finished = index >= items.length;
	const item = finished ? null : items[index];
	const answer = answers[index] as Answer | undefined;

	useEffect(() => {
		if (answer) nextRef.current?.focus();
		else inputRef.current?.focus();
	}, [answer, index]);

	function submit(given: string) {
		if (!item || answer) return;
		const expected = getExpectedAnswer(item);
		const correct =
			item.kind === "word"
				? isTypedAnswerCorrect(given, expected)
				: given === expected;
		setAnswers((previous) => [...previous, { given, correct }]);

		const audioId =
			item.kind === "word"
				? item.word.id
				: item.kind === "grammar"
					? getGrammarAudioId(item.mistake.lessonId, item.question.id)
					: null;
		playFeedback(correct, audioId ? () => play(audioId) : undefined);

		const saving = correct
			? resolveMistake(item.mistake.id)
			: recordMistakes([
					{
						kind: item.kind,
						itemId: item.mistake.itemId,
						lessonId: item.mistake.lessonId,
						game: "review",
					},
				]);
		saving.catch(() => setSaveFailed(true));
	}

	function handleTyped(event: FormEvent) {
		event.preventDefault();
		if (typed.trim()) submit(typed);
	}

	function handleNext() {
		stop();
		stopFeedback();
		setTyped("");
		setIndex((i) => i + 1);
		playFeedback(index + 1 === items.length ? "complete" : "next");
	}

	if (finished) {
		const fixed = answers.filter((a) => a.correct).length;
		return (
			<main className="game-screen">
				<section className="game-result">
					<p className="game-result__eyebrow">Ponovi napake</p>
					<h1 className="game-result__title">Krog končan</h1>
					<dl className="game-result__turns">
						<dt>odpravljenih napak</dt>
						<dd>
							{fixed} / {items.length}
						</dd>
					</dl>
					<p className="game-result__score">
						{fixed === items.length
							? "Vse napake v tem krogu so odpravljene."
							: "Napačno rešene ostanejo na seznamu za naslednjič."}
					</p>
					{saveFailed && (
						<p className="auth-error" role="alert">
							Nekaterih odgovorov ni bilo mogoče shraniti.
						</p>
					)}
					<div className="mistakes__result-actions">
						<button
							type="button"
							className="game-result__replay"
							onClick={onReplay}
						>
							Nov krog
						</button>
						<button
							type="button"
							className="game-result__back"
							onClick={() => navigate("/napake")}
						>
							Moje napake
						</button>
					</div>
				</section>
			</main>
		);
	}

	if (!item) return null;

	const [before, after] =
		item.kind === "grammar"
			? item.question.sentence.split("___")
			: ["", ""];

	return (
		<main className="game-screen review">
			<GameHeader
				title="Ponovi napake"
				done={answers.length}
				total={items.length}
			/>

			<p className="review__meta">
				{item.sourceTitleSl} · napačno že {item.mistake.count}×
			</p>

			{item.kind === "word" ? (
				<form className="review__word" onSubmit={handleTyped}>
					{item.word.imageSrc && (
						<img
							className="review__image"
							src={item.word.imageSrc}
							alt=""
							width={88}
							height={88}
						/>
					)}
					<p className="review__prompt">
						Napiši v angleščini: <strong>{item.word.sl}</strong>
					</p>
					<div className="review__input-row">
						<input
							ref={inputRef}
							className={
								answer
									? answer.correct
										? "review__input review__input--correct"
										: "review__input review__input--wrong"
									: "review__input"
							}
							lang="en"
							autoComplete="off"
							autoCapitalize="off"
							spellCheck={false}
							aria-label="Angleška beseda"
							value={answer ? answer.given : typed}
							readOnly={answer !== undefined}
							onChange={(event) => setTyped(event.target.value)}
						/>
						{!answer && (
							<button
								type="submit"
								className="game-action"
								disabled={!typed.trim()}
							>
								Preveri
							</button>
						)}
					</div>
				</form>
			) : (
				<>
					{item.kind === "reading" ? (
						<p className="review__question" lang="en">
							{item.question.question}
						</p>
					) : (
						<p className="fill__sentence" lang="en">
							{before}
							<span
								className={
									answer?.correct
										? "fill__blank fill__blank--done"
										: "fill__blank"
								}
							>
								{answer ? getExpectedAnswer(item) : "?"}
							</span>
							{after}
						</p>
					)}
					<div
						className={
							item.kind === "reading"
								? "fill__options review__options"
								: "fill__options"
						}
					>
						{options[index].map((option) => {
							let className = "fill__option";
							if (answer && option === getExpectedAnswer(item))
								className += " fill__option--correct";
							else if (answer?.given === option)
								className += " fill__option--wrong";
							return (
								<button
									key={option}
									type="button"
									className={className}
									disabled={answer !== undefined}
									onClick={() => submit(option)}
								>
									{option}
								</button>
							);
						})}
					</div>
				</>
			)}

			<div className="game-feedback" aria-live="polite">
				{answer && (
					<>
						<p
							className={
								answer.correct
									? "game-message game-message--correct"
									: "game-message game-message--wrong"
							}
						>
							{answer.correct ? (
								"Pravilno! Napaka je odstranjena s seznama."
							) : (
								<>
									Pravilno je:{" "}
									<strong lang="en">
										{getExpectedAnswer(item)}
									</strong>
								</>
							)}
						</p>
						{item.kind === "grammar" &&
							item.question.explanationSl && (
								<p>{item.question.explanationSl}</p>
							)}
						{item.kind === "reading" && (
							<p className="review__explanation">
								{item.question.explanationSl}
							</p>
						)}
						<button
							ref={nextRef}
							type="button"
							className="game-action"
							onClick={handleNext}
						>
							{index + 1 === items.length ? "Rezultat" : "Naprej"}
						</button>
					</>
				)}
			</div>
		</main>
	);
}

export default MistakeReview;
