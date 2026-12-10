import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { readingsById } from "../../data/readings";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useProgress } from "../../hooks/useProgress";
import type { Reading } from "../../models/reading";
import "./Reading.css";

type WriteState = "idle" | "saving" | "saved" | "best" | "error";

export default function ReadingPage() {
	const { readingId } = useParams();
	const reading = readingId ? readingsById.get(readingId) : undefined;
	const [attempt, setAttempt] = useState(0);
	if (!reading) return <Navigate to="/branje" replace />;
	return (
		<ReadingAttempt
			key={`${reading.id}-${attempt}`}
			reading={reading}
			onRetry={() => setAttempt((n) => n + 1)}
		/>
	);
}

function ReadingAttempt({
	reading,
	onRetry,
}: {
	reading: Reading;
	onRetry: () => void;
}) {
	const { saveReadingResult, recordMistakes } = useProgress();
	const { play: playFeedback } = useFeedbackAudio();
	const [selected, setSelected] = useState<Record<string, number>>({});
	const [checked, setChecked] = useState(false);
	const [scoreState, setScoreState] = useState<WriteState>("idle");
	const [mistakesState, setMistakesState] = useState<WriteState>("idle");
	const [showGlossary, setShowGlossary] = useState(false);
	const checkedRef = useRef(false);
	const savingRef = useRef(false);
	const scoreSaved = useRef(false);
	const mistakesSaved = useRef(false);
	const summaryRef = useRef<HTMLDivElement>(null);
	const total = reading.questions.length;
	const answeredCount = Object.keys(selected).length;
	const correctCount = reading.questions.filter(
		(question) => selected[question.id] === question.correctIndex,
	).length;
	const wrong = reading.questions.filter(
		(question) => selected[question.id] !== question.correctIndex,
	);
	const saving = scoreState === "saving" || mistakesState === "saving";
	useEffect(() => {
		if (checked) summaryRef.current?.focus();
	}, [checked]);

	async function persistResults() {
		if (savingRef.current) return;
		savingRef.current = true;
		const jobs: Promise<void>[] = [];
		if (!scoreSaved.current) {
			setScoreState("saving");
			jobs.push(
				saveReadingResult(reading.id, correctCount, total)
					.then((isBest) => {
						scoreSaved.current = true;
						setScoreState(isBest ? "best" : "saved");
					})
					.catch(() => {
						setScoreState("error");
					}),
			);
		}
		if (!mistakesSaved.current) {
			if (wrong.length === 0) {
				mistakesSaved.current = true;
				setMistakesState("saved");
			} else {
				setMistakesState("saving");
				jobs.push(
					recordMistakes(
						wrong.map((question) => ({
							kind: "reading" as const,
							itemId: `${reading.id}.${question.id}`,
							lessonId: reading.id,
							game: "reading" as const,
						})),
					)
						.then(() => {
							mistakesSaved.current = true;
							setMistakesState("saved");
						})
						.catch(() => {
							setMistakesState("error");
						}),
				);
			}
		}
		await Promise.all(jobs);
		savingRef.current = false;
	}

	function handleCheck() {
		if (checkedRef.current || answeredCount < total) return;
		checkedRef.current = true;
		setChecked(true);
		playFeedback(correctCount === total ? "complete" : "next");
		void persistResults();
	}

	return (
		<main className="reading reading--detail">
			<div className="reading__detail-top">
				<Link className="reading__back" to="/branje">
					Vsa besedila
				</Link>
				<span>
					Bralno razumevanje <span aria-hidden="true">·</span>{" "}
					{reading.questions.length} vprašanj
				</span>
			</div>
			<div className="reading__layout">
				<article className="reading__text" lang="en">
					<header>
						<div className="reading-card__badges">
							<span className="reading-card__level">
								{reading.level}
							</span>
							<span className="reading-card__topic">
								{reading.topic}
							</span>
						</div>
						<h1 className="reading__heading">{reading.title}</h1>
						<p className="reading__translation" lang="sl">
							{reading.titleSl}
						</p>
					</header>
					<div className="reading__paragraphs">
						{reading.paragraphs.map((paragraph, index) => (
							<p key={index}>
								<span
									className="reading__paragraph-number"
									aria-label={`Paragraph ${index + 1}`}
								>
									{index + 1}
								</span>
								{paragraph}
							</p>
						))}
					</div>
					{reading.glossary && reading.glossary.length > 0 && (
						<div className="reading__glossary" lang="sl">
							<button
								type="button"
								className="reading__glossary-toggle"
								aria-expanded={showGlossary}
								aria-controls="reading-glossary"
								onClick={() => setShowGlossary((open) => !open)}
							>
								{showGlossary
									? "Skrij slovarček"
									: "Pokaži slovarček"}
								<span aria-hidden="true">
									{showGlossary ? "−" : "+"}
								</span>
							</button>
							{showGlossary && (
								<dl id="reading-glossary">
									{reading.glossary.map((entry) => (
										<div key={entry.en}>
											<dt lang="en">{entry.en}</dt>
											<dd>{entry.sl}</dd>
										</div>
									))}
								</dl>
							)}
						</div>
					)}
					<p className="reading__article-note" lang="sl">
						Beri v svojem ritmu. Med odgovarjanjem se lahko vrneš k
						besedilu.
					</p>
				</article>
				<section
					className="reading__questions"
					aria-label="Vprašanja za preverjanje razumevanja"
				>
					<header className="reading__question-heading">
						<p className="reading__eyebrow">PREVERI RAZUMEVANJE</p>
						<h2>Od informacij do pomena.</h2>
						<p>
							Pri vsakem vprašanju izberi en odgovor. Razlage se
							pokažejo, ko preveriš celotno nalogo.
						</p>
						<span role="status">
							{checked
								? "Odgovori so preverjeni"
								: `${answeredCount} od ${total} odgovorov izbranih`}
						</span>
					</header>
					{reading.questions.map((question, number) => {
						const chosen = selected[question.id];
						const isCorrect = chosen === question.correctIndex;
						return (
							<fieldset
								key={question.id}
								className="reading-question"
								disabled={checked}
							>
								<legend
									className="reading-question__legend"
									lang="en"
								>
									{number + 1}. {question.question}
								</legend>
								<h3
									className="reading-question__heading"
									lang="en"
									aria-hidden="true"
								>
									<span className="reading-question__number">
										{number + 1}
									</span>
									<span>{question.question}</span>
								</h3>
								{question.options.map((option, index) => {
									const resultClass =
										checked &&
										index === question.correctIndex
											? " reading-option--correct"
											: checked && index === chosen
												? " reading-option--wrong"
												: "";
									return (
										<label
											key={option}
											className={`reading-option${resultClass}`}
										>
											<input
												type="radio"
												name={`${reading.id}-${question.id}`}
												checked={chosen === index}
												onChange={() =>
													setSelected((previous) => ({
														...previous,
														[question.id]: index,
													}))
												}
											/>
											<span lang="en">{option}</span>
											{checked &&
												(index ===
													question.correctIndex ||
													index === chosen) && (
													<span
														className="reading-option__mark"
														aria-label={
															index ===
															question.correctIndex
																? "Pravilen odgovor"
																: "Napačen odgovor"
														}
													>
														{index ===
														question.correctIndex
															? "✓"
															: "×"}
													</span>
												)}
										</label>
									);
								})}
								{checked && (
									<p
										className={`reading-question__explanation${isCorrect ? " reading-question__explanation--correct" : ""}`}
									>
										<strong>
											{isCorrect
												? "Pravilno."
												: "Poglej razlago."}
										</strong>{" "}
										{question.explanationSl}
									</p>
								)}
							</fieldset>
						);
					})}
					{!checked ? (
						<div className="reading__check">
							<button
								type="button"
								className="reading__button reading__button--primary"
								disabled={answeredCount < total}
								onClick={handleCheck}
							>
								Preveri odgovore
							</button>
							<p>
								{answeredCount < total
									? `Pred preverjanjem odgovori na vseh ${total} vprašanj.`
									: "Vse je pripravljeno za preverjanje."}
							</p>
						</div>
					) : (
						<div
							ref={summaryRef}
							className="reading__summary"
							tabIndex={-1}
							aria-live="polite"
						>
							<p className="reading__eyebrow">TVOJ REZULTAT</p>
							<p className="reading__score">
								{correctCount}
								<span> / {total}</span>
							</p>
							<p>
								{correctCount === total
									? "Dobro razumeš besedilo in njegove podrobnosti."
									: "Razlage ti pokažejo, kje poiskati oporo v besedilu."}
							</p>
							{scoreState === "saving" && (
								<p role="status">Shranjevanje rezultata …</p>
							)}
							{scoreState === "best" && (
								<p className="reading__saved">
									Nov najboljši rezultat je shranjen.
								</p>
							)}
							{scoreState === "saved" && (
								<p className="reading__saved">
									Tvoj dosedanji najboljši rezultat ostaja
									shranjen.
								</p>
							)}
							{scoreState === "error" && (
								<p className="reading__save-error" role="alert">
									Shranjevanje rezultata ni potrjeno.
								</p>
							)}
							{wrong.length > 0 && (
								<p
									className={
										mistakesState === "error"
											? "reading__save-error"
											: "reading__save-note"
									}
									role={
										mistakesState === "error"
											? "alert"
											: undefined
									}
								>
									{mistakesState === "saving"
										? "Dodajanje napačnih odgovorov med tvoje napake …"
										: mistakesState === "saved"
											? "Napačni odgovori so shranjeni za osebno ponavljanje."
											: "Dodajanje napačnih odgovorov ni potrjeno. Preveri povezavo in poskusi znova."}
								</p>
							)}
							{(scoreState === "error" ||
								mistakesState === "error") && (
								<button
									className="reading__button"
									disabled={saving}
									onClick={() => void persistResults()}
								>
									Ponovi neuspešno shranjevanje
								</button>
							)}
							<div className="reading__actions">
								<button
									className="reading__button reading__button--primary"
									disabled={saving}
									onClick={onRetry}
								>
									Reši znova
								</button>
								{wrong.length > 0 &&
									mistakesState === "saved" && (
										<Link
											className="reading__button"
											to="/napake"
										>
											Moje napake
										</Link>
									)}
							</div>
						</div>
					)}
				</section>
			</div>
		</main>
	);
}
