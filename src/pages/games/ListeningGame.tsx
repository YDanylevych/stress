import { useRef, useState } from "react";
import { Navigate } from "react-router";
import TobiBubble from "../../components/mascot/TobiBubble";
import { useTobiReaction } from "../../game/useTobiReaction";
import GameHeader from "../../components/game/GameHeader";
import GameResultSave from "../../components/game/GameResultSave";
import { openmoji } from "../../data/images";
import {
	createListeningQuestions,
	getListeningWords,
	supportsContextListening,
} from "../../game/listening";
import { useGameSession } from "../../hooks/useGameSession";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useWordAudio } from "../../hooks/useWordAudio";
import type { Lesson } from "../../models/lesson";
import "./ListeningGame.css";

interface ListeningGameProps {
	lesson: Lesson;
}

interface ListeningRoundProps {
	lesson: Lesson;
	onReplay: () => void;
}

function ListeningGame({ lesson }: ListeningGameProps) {
	const [round, setRound] = useState(0);

	if (getListeningWords(lesson).length < 2) {
		return <Navigate to={`/lekcija/${lesson.id}`} replace />;
	}

	return (
		<ListeningRound
			key={round}
			lesson={lesson}
			onReplay={() => setRound((r) => r + 1)}
		/>
	);
}

function ListeningRound({ lesson, onReplay }: ListeningRoundProps) {
	const [questions] = useState(() => createListeningQuestions(lesson));
	const { play, playContext, stop, playingWordId, error } = useWordAudio();
	const { play: playFeedback, stop: stopFeedback } = useFeedbackAudio();
	const tobi = useTobiReaction();
	const { resolvedCount, totalCount, result, errorItemIds, dispatch } =
		useGameSession({
			gameType: "listening",
			itemIds: questions.map((question) => question.word.id),
		});
	const [index, setIndex] = useState(0);
	const [picked, setPicked] = useState<string | null>(null);
	const [wrong, setWrong] = useState<string[]>([]);
	const [hasListened, setHasListened] = useState(false);
	const submissions = useRef(new Set<string>());
	const solved = useRef(false);
	const soundButton = useRef<HTMLButtonElement>(null);

	if (result !== null && index === questions.length) {
		return (
			<GameResultSave
				title="Slušno razumevanje"
				className="listening"
				lessonId={lesson.id}
				result={result}
				onReplay={onReplay}
				mistakeKind="word"
				mistakeItemIds={errorItemIds}
			/>
		);
	}

	const question = questions[index];
	const contextual = supportsContextListening(question.word);

	function handleListen() {
		stopFeedback();
		setHasListened(true);
		if (contextual) playContext(question.word);
		else play(question.word);
	}

	function handlePick(id: string) {
		if (!hasListened || solved.current || submissions.current.has(id))
			return;
		if (!question.options.some((option) => option.id === id)) return;
		submissions.current.add(id);
		const correct = id === question.word.id;
		tobi.onAnswer(correct);
		dispatch({ type: "answer", itemId: question.word.id, correct });
		stop();
		playFeedback(correct);

		if (correct) {
			solved.current = true;
			setPicked(id);
		} else {
			setWrong((prev) => [...prev, id]);
		}
	}

	function handleNext() {
		if (!solved.current) return;
		solved.current = false;
		submissions.current.clear();
		stopFeedback();
		stop();
		const next = index + 1;
		setIndex(next);
		setPicked(null);
		setWrong([]);
		setHasListened(false);
		if (next < questions.length) {
			playFeedback("next");
			soundButton.current?.focus();
		} else {
			playFeedback("complete");
		}
	}

	return (
		<main className="game-screen listening">
			<GameHeader
				title="Slušno razumevanje"
				done={resolvedCount}
				total={totalCount}
			/>
			<div className="game-tobi">
				<TobiBubble mood={tobi.mood} message={tobi.message} />
			</div>

			<p className="practice-instructions">
				{contextual
					? "Poslušaj stavek in izberi angleško razlago izraza, ki ga slišiš v kontekstu. Pozorno poslušaj, kako ga govorec uporabi."
					: "Predvajaj angleško besedo in izberi ustrezno sliko."}{" "}
				Posnetek lahko poslušaš večkrat.
			</p>

			<div className="listening__player">
				<button
					ref={soundButton}
					className={
						playingWordId === question.word.id
							? "listening__sound listening__sound--playing"
							: "listening__sound"
					}
					onClick={handleListen}
					aria-label={
						contextual
							? "Predvajaj stavek v angleščini"
							: "Predvajaj besedo"
					}
				>
					<span className="listening__sound-icon">
						<img
							src={openmoji("1F50A")}
							alt=""
							width={34}
							height={34}
						/>
					</span>
					<span>
						{playingWordId === question.word.id
							? "Predvajanje…"
							: contextual
								? "Poslušaj stavek"
								: "Poslušaj besedo"}
					</span>
					<span className="listening__sound-waves" aria-hidden="true">
						<span />
						<span />
						<span />
					</span>
				</button>
				{error && (
					<p className="listening__audio" role="alert">
						{error} Poskusi predvajati posnetek znova.
					</p>
				)}
			</div>
			<p className="listening__instruction" role="status">
				{hasListened
					? contextual
						? "Katera razlaga ustreza izrazu v slišanem stavku?"
						: "Katera slika ustreza besedi?"
					: "Najprej poslušaj posnetek, nato izberi odgovor."}
			</p>

			<div
				className={`listening__options${contextual ? " listening__options--context" : ""}`}
				role="group"
				aria-label={
					contextual
						? "Izberi angleško razlago slišanega izraza"
						: "Izberi sliko"
				}
			>
				{question.options.map((option, optionIndex) => {
					const isWrong = wrong.includes(option.id);
					const isCorrect = picked === option.id;
					let className = "listening__option";
					if (isCorrect) className += " listening__option--correct";
					else if (isWrong) className += " listening__option--wrong";

					return (
						<button
							key={option.id}
							className={className}
							aria-label={
								contextual
									? option.definitionEn
									: `Slika: ${option.sl}`
							}
							lang={contextual ? "en" : "sl"}
							disabled={
								!hasListened || picked !== null || isWrong
							}
							onClick={() => handlePick(option.id)}
						>
							{contextual ? (
								<>
									<span
										className="listening__choice-letter"
										aria-hidden="true"
									>
										{String.fromCharCode(65 + optionIndex)}
									</span>
									<span className="listening__definition">
										{option.definitionEn}
									</span>
								</>
							) : (
								<img
									src={option.imageSrc}
									alt=""
									width={96}
									height={96}
								/>
							)}
							<span
								className="listening__mark"
								aria-hidden="true"
							>
								{isCorrect ? "✓" : isWrong ? "✗" : ""}
							</span>
						</button>
					);
				})}
			</div>

			<div className="game-feedback" aria-live="polite">
				{picked === null && wrong.length > 0 && (
					<p className="game-message game-message--wrong">
						{contextual
							? "Razlaga ne ustreza izrazu. Poslušaj kontekst znova in izberi drugo možnost."
							: "Slika ne ustreza posnetku. Poslušaj znova in izberi drugo možnost."}
					</p>
				)}
				{picked !== null && (
					<>
						<p className="game-message game-message--correct">
							<strong lang="en">{question.word.en}</strong>
						</p>
						{contextual && (
							<div className="listening__context-feedback">
								<p lang="en">{question.word.definitionEn}</p>
								<blockquote lang="en">
									{question.word.listeningSentence}
								</blockquote>
							</div>
						)}
						<button className="game-action" onClick={handleNext}>
							{index + 1 === questions.length
								? "Poglej rezultat"
								: contextual
									? "Naslednji stavek"
									: "Naslednja beseda"}
						</button>
					</>
				)}
			</div>
		</main>
	);
}

export default ListeningGame;
