import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { readingsById } from "../../data/readings";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useProgress } from "../../hooks/useProgress";
import type { Reading } from "../../models/reading";
import "./Reading.css";

function ReadingPage() {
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

type SaveState = "idle" | "saving" | "saved" | "best" | "error";

interface ReadingAttemptProps {
	reading: Reading;
	onRetry: () => void;
}

// Besedilo levo, vprašanja desno. Odgovori se preverijo vsi naenkrat,
// ker bralna naloga na maturi deluje enako.
function ReadingAttempt({ reading, onRetry }: ReadingAttemptProps) {
	const navigate = useNavigate();
	const { saveReadingResult, recordMistakes } = useProgress();
	const { play: playFeedback } = useFeedbackAudio();
	const [selected, setSelected] = useState<Record<string, number>>({});
	const [checked, setChecked] = useState(false);
	const [saveState, setSaveState] = useState<SaveState>("idle");
	const [showGlossary, setShowGlossary] = useState(false);

	const total = reading.questions.length;
	const answeredCount = Object.keys(selected).length;
	const correctCount = reading.questions.filter(
		(question) => selected[question.id] === question.correctIndex,
	).length;

	async function handleCheck() {
		if (checked || answeredCount < total) return;
		setChecked(true);
		playFeedback(correctCount === total ? "complete" : "next");
		setSaveState("saving");

		const wrong = reading.questions.filter(
			(question) => selected[question.id] !== question.correctIndex,
		);
		try {
			const [isBest] = await Promise.all([
				saveReadingResult(reading.id, correctCount, total),
				recordMistakes(
					wrong.map((question) => ({
						kind: "reading" as const,
						itemId: `${reading.id}.${question.id}`,
						lessonId: reading.id,
						game: "reading" as const,
					})),
				),
			]);
			setSaveState(isBest ? "best" : "saved");
		} catch {
			setSaveState("error");
		}
	}

	return (
		<main className="reading reading--detail">
			<button
				type="button"
				className="reading__back"
				onClick={() => navigate("/branje")}
			>
				← Vsa besedila
			</button>

			<div className="reading__layout">
				<article className="reading__text" lang="en">
					<div className="reading-card__badges">
						<span className="reading-card__level">
							{reading.level}
						</span>
						<span className="reading-card__topic">
							{reading.topic}
						</span>
					</div>
					<h1 className="reading__heading">{reading.title}</h1>
					{reading.paragraphs.map((paragraph, index) => (
						<p key={index}>
							<span className="reading__paragraph-number">
								{index + 1}
							</span>
							{paragraph}
						</p>
					))}

					{reading.glossary && reading.glossary.length > 0 && (
						<div className="reading__glossary" lang="sl">
							<button
								type="button"
								className="reading__glossary-toggle"
								aria-expanded={showGlossary}
								onClick={() => setShowGlossary((open) => !open)}
							>
								{showGlossary
									? "Skrij slovarček"
									: "Pokaži slovarček"}
							</button>
							{showGlossary && (
								<dl>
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
				</article>

				<section className="reading__questions" aria-label="Vprašanja">
					{reading.questions.map((question, number) => {
						const chosen = selected[question.id];
						const isCorrect = chosen === question.correctIndex;
						return (
							<fieldset
								key={question.id}
								className="reading-question"
								disabled={checked}
							>
								<legend lang="en">
									{number + 1}. {question.question}
								</legend>
								{question.options.map((option, index) => {
									let className = "reading-option";
									if (
										checked &&
										index === question.correctIndex
									)
										className += " reading-option--correct";
									else if (checked && index === chosen)
										className += " reading-option--wrong";
									return (
										<label
											key={option}
											className={className}
										>
											<input
												type="radio"
												name={question.id}
												checked={chosen === index}
												onChange={() =>
													setSelected((previous) => ({
														...previous,
														[question.id]: index,
													}))
												}
											/>
											<span lang="en">{option}</span>
										</label>
									);
								})}
								{checked && (
									<p
										className={
											isCorrect
												? "reading-question__explanation reading-question__explanation--correct"
												: "reading-question__explanation"
										}
									>
										<strong>
											{isCorrect
												? "Pravilno."
												: "Napačno."}
										</strong>{" "}
										{question.explanationSl}
									</p>
								)}
							</fieldset>
						);
					})}

					{!checked ? (
						<button
							type="button"
							className="reading__button reading__button--primary"
							disabled={answeredCount < total}
							onClick={() => void handleCheck()}
						>
							Preveri odgovore ({answeredCount} / {total})
						</button>
					) : (
						<div className="reading__summary" aria-live="polite">
							<p className="reading__score">
								{correctCount} / {total} pravilnih
							</p>
							{saveState === "saving" && (
								<p role="status">Shranjevanje…</p>
							)}
							{saveState === "best" && (
								<p>Nov najboljši rezultat je shranjen.</p>
							)}
							{saveState === "error" && (
								<p className="auth-error" role="alert">
									Rezultata ni bilo mogoče shraniti.
								</p>
							)}
							{correctCount < total && (
								<p>
									Napačni odgovori so dodani med tvoje napake.
								</p>
							)}
							<div className="reading__actions">
								<button
									type="button"
									className="reading__button reading__button--primary"
									onClick={onRetry}
								>
									Poskusi znova
								</button>
								{correctCount < total && (
									<button
										type="button"
										className="reading__button"
										onClick={() => navigate("/napake")}
									>
										Moje napake
									</button>
								)}
							</div>
						</div>
					)}
				</section>
			</div>
		</main>
	);
}

export default ReadingPage;
