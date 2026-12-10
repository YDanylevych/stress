import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { secondaryLessons, secondaryLevelNoteSl } from "../../data/secondary";
import {
	buildFinalTestQuestions,
	evaluateFinalTest,
	formatElapsedTime,
	type FinalTestQuestion,
} from "../../game/finalTest";
import "./FinalTestPage.css";

type Phase = "setup" | "active" | "finished";
type ReviewFilter = "all" | "wrong";

const QUESTION_COUNTS = [10, 15] as const;

export default function FinalTestPage() {
	const [phase, setPhase] = useState<Phase>("setup");
	const [questionCount, setQuestionCount] = useState<number>(12);
	const [selectedModule, setSelectedModule] = useState<string>("all");
	const [questions, setQuestions] = useState<FinalTestQuestion[]>([]);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [answers, setAnswers] = useState<Record<string, string>>({});
	const [elapsedSeconds, setElapsedSeconds] = useState(0);
	const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");

	useEffect(() => {
		if (phase !== "active") return;
		const timerId = window.setInterval(() => {
			setElapsedSeconds((prev) => prev + 1);
		}, 1000);
		return () => window.clearInterval(timerId);
	}, [phase]);

	const summary = useMemo(
		() => evaluateFinalTest(questions, answers),
		[questions, answers],
	);

	function startTest(count = questionCount, moduleId = selectedModule) {
		const nextQuestions = buildFinalTestQuestions({ count, moduleId });
		setQuestions(nextQuestions);
		setAnswers({});
		setCurrentIndex(0);
		setElapsedSeconds(0);
		setReviewFilter("all");
		setPhase("active");
	}

	function selectAnswer(questionId: string, option: string) {
		setAnswers((prev) => ({ ...prev, [questionId]: option }));
	}

	function finishTest() {
		setPhase("finished");
	}

	const answeredCount = questions.filter((q) =>
		Boolean(answers[q.id]),
	).length;
	const currentQuestion = questions[currentIndex];
	const allAnswered =
		questions.length > 0 && answeredCount === questions.length;

	const visibleReviewItems =
		reviewFilter === "wrong"
			? summary.items.filter((item) => !item.isCorrect)
			: summary.items;

	if (phase === "setup") {
		return (
			<main className="student-page final-test">
				<header className="page-heading">
					<p className="final-test__eyebrow">SAMOPREVERJANJE B1–B2</p>
					<h1>Preizkus znanja B1–B2</h1>
					<p>
						Preveri svoje znanje iz vseh štirih srednješolskih
						modulov z naključnim izborom besedišča in slovnice. Med
						reševanjem ni takojšnjih namigov; rezultat in razlago
						napak prejmeš po zaključku.
					</p>
				</header>

				<section
					className="final-test__card final-test__setup"
					aria-label="Nastavitve preizkusa"
				>
					<div className="final-test__group">
						<h2>1. Število vprašanj</h2>
						<div className="final-test__choices" role="group">
							{[...QUESTION_COUNTS, 12]
								.sort((a, b) => a - b)
								.map((count) => (
									<button
										key={count}
										type="button"
										data-ui-sound
										className={`final-test__pill${questionCount === count ? " is-selected" : ""}`}
										onClick={() => setQuestionCount(count)}
									>
										{count} vprašanj
									</button>
								))}
						</div>
					</div>

					<div className="final-test__group">
						<h2>2. Obseg gradiva</h2>
						<div className="final-test__choices" role="group">
							<button
								type="button"
								data-ui-sound
								className={`final-test__pill${selectedModule === "all" ? " is-selected" : ""}`}
								onClick={() => setSelectedModule("all")}
							>
								Vsi štirje moduli (B1–B2)
							</button>
							{secondaryLessons.map((lesson) => (
								<button
									key={lesson.id}
									type="button"
									data-ui-sound
									className={`final-test__pill${selectedModule === lesson.id ? " is-selected" : ""}`}
									onClick={() => setSelectedModule(lesson.id)}
								>
									{lesson.cefr} · {lesson.title}
								</button>
							))}
						</div>
					</div>

					<div className="final-test__meta-grid">
						<div className="final-test__meta-item">
							<span>Vrsta nalog</span>
							<strong>Besedišče + slovnica</strong>
						</div>
						<div className="final-test__meta-item">
							<span>Preverjanje</span>
							<strong>Po zaključku z razlago</strong>
						</div>
						<div className="final-test__meta-item">
							<span>Časovnik</span>
							<strong>Spremlja čas reševanja</strong>
						</div>
					</div>

					<div className="final-test__actions">
						<button
							type="button"
							data-ui-sound
							className="final-test__primary"
							onClick={() => startTest()}
						>
							Začni preizkus
						</button>
					</div>

					<p className="final-test__note">{secondaryLevelNoteSl}</p>
				</section>
			</main>
		);
	}

	if (phase === "active" && currentQuestion) {
		const progressPercent = Math.round(
			(answeredCount / questions.length) * 100,
		);
		const chosen = answers[currentQuestion.id];

		return (
			<main className="student-page final-test">
				<header className="final-test__active-head">
					<div>
						<p className="final-test__eyebrow">
							PREIZKUS ZNANJA B1–B2
						</p>
						<h1>
							Vprašanje {currentIndex + 1} / {questions.length}
						</h1>
					</div>
					<div className="final-test__status-badges">
						<span className="final-test__badge">
							Odgovorjeno: {answeredCount} / {questions.length}
						</span>
						<span
							className="final-test__badge final-test__timer"
							aria-label="Porabljeni čas"
						>
							Čas: {formatElapsedTime(elapsedSeconds)}
						</span>
					</div>
				</header>

				<div
					className="final-test__progress"
					role="progressbar"
					aria-valuemin={0}
					aria-valuemax={questions.length}
					aria-valuenow={answeredCount}
					aria-label="Napredek reševanja"
				>
					<div
						className="final-test__progress-bar"
						style={{ width: `${progressPercent}%` }}
					/>
				</div>

				<section className="final-test__card final-test__question-card">
					<div className="final-test__question-meta">
						<span className="final-test__tag">
							{currentQuestion.cefr} ·{" "}
							{currentQuestion.moduleTitle}
						</span>
						<span className="final-test__tag final-test__tag--kind">
							{currentQuestion.kind === "grammar"
								? "Slovnica"
								: "Besedišče"}
						</span>
					</div>

					<p className="final-test__prompt-label">
						{currentQuestion.promptLabelSl}
					</p>
					<h2 className="final-test__prompt">
						{currentQuestion.prompt}
					</h2>
					{currentQuestion.clueEn && (
						<p className="final-test__clue">
							Definicija: {currentQuestion.clueEn}
						</p>
					)}

					<div className="final-test__options" role="radiogroup">
						{currentQuestion.options.map((option) => {
							const isSelected = chosen === option;
							return (
								<button
									key={option}
									type="button"
									role="radio"
									aria-checked={isSelected}
									data-ui-sound
									className={`final-test__option${isSelected ? " is-selected" : ""}`}
									onClick={() =>
										selectAnswer(currentQuestion.id, option)
									}
								>
									<span
										className="final-test__radio-dot"
										aria-hidden="true"
									/>
									<span>{option}</span>
								</button>
							);
						})}
					</div>

					<div className="final-test__nav-row">
						<button
							type="button"
							data-ui-sound
							className="final-test__secondary"
							disabled={currentIndex === 0}
							onClick={() =>
								setCurrentIndex((prev) => Math.max(0, prev - 1))
							}
						>
							← Prejšnje
						</button>

						<div className="final-test__nav-right">
							{currentIndex < questions.length - 1 ? (
								<button
									type="button"
									data-ui-sound
									className="final-test__primary"
									onClick={() =>
										setCurrentIndex((prev) =>
											Math.min(
												questions.length - 1,
												prev + 1,
											),
										)
									}
								>
									Naslednje →
								</button>
							) : (
								<button
									type="button"
									data-ui-sound
									className="final-test__primary"
									onClick={finishTest}
								>
									Zaključi in preveri
								</button>
							)}
						</div>
					</div>
				</section>

				<nav
					className="final-test__stepper"
					aria-label="Kazalo vprašanj"
				>
					{questions.map((question, index) => {
						const isAnswered = Boolean(answers[question.id]);
						const isCurrent = index === currentIndex;
						return (
							<button
								key={question.id}
								type="button"
								className={`final-test__step${isCurrent ? " is-current" : ""}${isAnswered ? " is-answered" : ""}`}
								aria-label={`Vprašanje ${index + 1}${isAnswered ? " (odgovorjeno)" : ""}`}
								aria-current={isCurrent ? "step" : undefined}
								onClick={() => setCurrentIndex(index)}
							>
								{index + 1}
							</button>
						);
					})}
				</nav>

				<div className="final-test__bottom-bar">
					<button
						type="button"
						className="final-test__ghost"
						onClick={() => setPhase("setup")}
					>
						Prekliči preizkus
					</button>
					<button
						type="button"
						data-ui-sound
						className="final-test__secondary"
						onClick={finishTest}
					>
						{allAnswered
							? "Oddaj preizkus"
							: `Oddaj zdaj (${answeredCount}/${questions.length})`}
					</button>
				</div>
			</main>
		);
	}

	return (
		<main className="student-page final-test">
			<header className="page-heading">
				<p className="final-test__eyebrow">REZULTAT PREIZKUSA B1–B2</p>
				<h1>
					{summary.correctCount} / {summary.total} pravilnih (
					{summary.percentage} %)
				</h1>
				<p>{summary.readinessLabelSl}</p>
			</header>

			<section className="final-test__card final-test__summary">
				<div className="final-test__meta-grid">
					<div className="final-test__meta-item">
						<span>Uspešnost</span>
						<strong>{summary.percentage} %</strong>
					</div>
					<div className="final-test__meta-item">
						<span>Napačni / neodgovorjeni</span>
						<strong>{summary.wrongCount}</strong>
					</div>
					<div className="final-test__meta-item">
						<span>Porabljeni čas</span>
						<strong>{formatElapsedTime(elapsedSeconds)}</strong>
					</div>
				</div>

				<div className="final-test__modules-breakdown">
					{summary.byModule.map((mod) => (
						<div
							key={mod.lessonId}
							className="final-test__module-chip"
						>
							<span>
								{mod.cefr} · {mod.moduleTitle}
							</span>
							<strong>
								{mod.correct} / {mod.total}
							</strong>
						</div>
					))}
				</div>

				<div className="final-test__actions">
					<button
						type="button"
						data-ui-sound
						className="final-test__primary"
						onClick={() => startTest()}
					>
						Nov naključni preizkus
					</button>
					<button
						type="button"
						data-ui-sound
						className="final-test__secondary"
						onClick={() => setPhase("setup")}
					>
						Spremeni nastavitve
					</button>
					<Link className="final-test__ghost-link" to="/lekcije">
						Nazaj na lekcije
					</Link>
				</div>
			</section>

			<section className="final-test__review">
				<div className="final-test__review-head">
					<h2>Pregled odgovorov in razlaga</h2>
					<div className="final-test__choices">
						<button
							type="button"
							className={`final-test__pill${reviewFilter === "all" ? " is-selected" : ""}`}
							onClick={() => setReviewFilter("all")}
						>
							Vsa vprašanja ({summary.total})
						</button>
						<button
							type="button"
							className={`final-test__pill${reviewFilter === "wrong" ? " is-selected" : ""}`}
							onClick={() => setReviewFilter("wrong")}
						>
							Samo napake ({summary.wrongCount})
						</button>
					</div>
				</div>

				{visibleReviewItems.length === 0 ? (
					<p className="final-test__perfect">
						Vsi odgovori v tem preizkusu so bili pravilni!
					</p>
				) : (
					<ol className="final-test__review-list">
						{visibleReviewItems.map((item, idx) => (
							<li
								key={item.question.id}
								className={`final-test__review-item ${item.isCorrect ? "is-correct" : "is-wrong"}`}
							>
								<div className="final-test__question-meta">
									<span className="final-test__tag">
										#{idx + 1} · {item.question.cefr} ·{" "}
										{item.question.moduleTitle}
									</span>
									<span
										className={`final-test__verdict ${item.isCorrect ? "is-correct" : "is-wrong"}`}
									>
										{item.isCorrect
											? "Pravilno"
											: "Napačno"}
									</span>
								</div>
								<p className="final-test__review-prompt">
									{item.question.prompt}
								</p>
								<p className="final-test__review-answers">
									<span>
										Tvoj odgovor:{" "}
										<strong>
											{item.selectedAnswer ??
												"brez odgovora"}
										</strong>
									</span>
									{!item.isCorrect && (
										<span>
											Pravilni odgovor:{" "}
											<strong>
												{item.question.correctAnswer}
											</strong>
										</span>
									)}
								</p>
								<p className="final-test__explanation">
									{item.question.explanationSl}
								</p>
							</li>
						))}
					</ol>
				)}
			</section>
		</main>
	);
}
