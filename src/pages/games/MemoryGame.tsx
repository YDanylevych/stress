import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import TobiBubble from "../../components/mascot/TobiBubble";
import { useTobiReaction } from "../../game/useTobiReaction";
import GameHeader from "../../components/game/GameHeader";
import GameResultSave from "../../components/game/GameResultSave";
import { wordsById } from "../../data";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useGameSession } from "../../hooks/useGameSession";
import { useWordAudio } from "../../hooks/useWordAudio";
import type { Lesson } from "../../models/lesson";
import type { Word } from "../../models/word";
import { shuffle } from "../../utils/shuffle";
import "./MemoryGame.css";

interface MemoryGameProps {
	lesson: Lesson;
}

interface MemoryRoundProps extends MemoryGameProps {
	onReplay: () => void;
}

interface MemoryCard {
	id: string;
	kind: "en" | "definition" | "image";
	word: Word;
}

const MISMATCH_DELAY = 1000;

function MemoryGame({ lesson }: MemoryGameProps) {
	const [round, setRound] = useState(0);

	if (!lesson.content.wordIds.some((id) => wordsById.has(id))) {
		return <Navigate to={`/lekcija/${lesson.id}`} replace />;
	}

	return (
		<MemoryRound
			key={`${lesson.id}:${round}`}
			lesson={lesson}
			onReplay={() => setRound((r) => r + 1)}
		/>
	);
}

function MemoryRound({ lesson, onReplay }: MemoryRoundProps) {
	const [words] = useState(() =>
		[...new Set(lesson.content.wordIds)]
			.map((id) => wordsById.get(id))
			.filter((word): word is Word => word !== undefined),
	);
	const [cards] = useState(() =>
		shuffle(
			words.flatMap<MemoryCard>((word) => [
				{ id: `${word.id}:en`, kind: "en", word },
				{
					id: `${word.id}:meaning`,
					kind: word.definitionEn?.trim() ? "definition" : "image",
					word,
				},
			]),
		),
	);
	const { resolvedCount, totalCount, result, dispatch } = useGameSession({
		gameType: "memory",
		itemIds: words.map((word) => word.id),
	});
	const { play, stop, error } = useWordAudio();
	const { play: playFeedback, stop: stopFeedback } = useFeedbackAudio();
	const tobi = useTobiReaction();
	const [selected, setSelected] = useState<MemoryCard[]>([]);
	const [solved, setSolved] = useState<Set<string>>(() => new Set());
	const [turns, setTurns] = useState(0);
	const [showResult, setShowResult] = useState(false);
	const [lastWord, setLastWord] = useState<Word>();
	const isWaiting = selected.length === 2;
	const hasDefinitions = words.some((word) => word.definitionEn?.trim());

	useEffect(() => {
		if (!isWaiting) return;
		const timer = window.setTimeout(() => {
			setSelected([]);
		}, MISMATCH_DELAY);
		return () => window.clearTimeout(timer);
	}, [isWaiting]);

	function handleFlip(card: MemoryCard) {
		if (
			result !== null ||
			isWaiting ||
			solved.has(card.word.id) ||
			selected.some((item) => item.id === card.id)
		) {
			return;
		}

		stopFeedback();
		stop();
		const first = selected[0];
		if (!first) {
			setSelected([card]);
			playFeedback("tap");
			return;
		}

		setTurns((count) => count + 1);
		const isMatch =
			first.word.id === card.word.id && first.kind !== card.kind;
		if (isMatch) {
			tobi.onAnswer(true);
			setSolved((previous) => new Set(previous).add(card.word.id));
			setSelected([]);
			dispatch({ type: "resolve-pair", itemId: card.word.id });
			setLastWord(card.word);
			const isLastPair = solved.size + 1 === words.length;
			if (isLastPair) finishRound();
			else playFeedback(true, () => play(card.word));
		} else {
			setSelected([first, card]);
			dispatch({ type: "memory-mismatch" });
			playFeedback(false);
		}
	}

	function finishRound() {
		setShowResult(true);
		playFeedback("complete");
	}

	if (showResult && result?.gameType === "memory") {
		return (
			<GameResultSave
				title="Utrjevanje s pari"
				className="memory"
				lessonId={lesson.id}
				result={result}
				onReplay={onReplay}
			/>
		);
	}

	function renderCard(card: MemoryCard, index: number) {
		const isSolved = solved.has(card.word.id);
		const isOpen = isSolved || selected.some((item) => item.id === card.id);
		const isUnavailable = isOpen || isWaiting || result !== null;
		let className = "memory__card";
		if (isOpen) className += " memory__card--open";
		if (isSolved) className += " memory__card--solved";
		const label = isOpen
			? card.kind === "en"
				? card.word.en
				: card.kind === "definition"
					? `Razlaga: ${card.word.definitionEn}`
					: `Slika: ${card.word.sl}`
			: `Obrni kartico ${index + 1}${card.kind === "definition" ? ": razlaga" : card.kind === "en" && hasDefinitions ? ": izraz" : ""}`;

		return (
			<button
				key={card.id}
				type="button"
				className={className}
				aria-label={isSolved ? `${label}, najden par` : label}
				aria-pressed={isOpen}
				aria-disabled={isUnavailable}
				onClick={() => handleFlip(card)}
			>
				<span className="memory__card-inner" aria-hidden="true">
					<span className="memory__face memory__back">
						<span className="memory__card-index">
							{String(index + 1).padStart(2, "0")}
						</span>
						{hasDefinitions && (
							<span className="memory__card-type">
								{card.kind === "en"
									? "IZRAZ"
									: card.kind === "definition"
										? "POMEN"
										: "SLIKA"}
							</span>
						)}
					</span>
					<span className="memory__face memory__front">
						{card.kind === "en" ? (
							<span className="memory__word" lang="en">
								{card.word.en}
							</span>
						) : card.kind === "definition" ? (
							<span className="memory__definition" lang="en">
								{card.word.definitionEn}
							</span>
						) : card.word.imageSrc ? (
							<img
								className="memory__image"
								src={card.word.imageSrc}
								alt=""
								width={80}
								height={80}
								draggable={false}
							/>
						) : (
							<span className="memory__word" lang="sl">
								{card.word.sl}
							</span>
						)}
					</span>
				</span>
			</button>
		);
	}

	return (
		<main className="game-screen memory">
			<GameHeader
				title="Utrjevanje s pari"
				done={resolvedCount}
				total={totalCount}
			/>
			<div className="game-tobi">
				<TobiBubble mood={tobi.mood} message={tobi.message} />
			</div>
			<p className="practice-instructions">
				{hasDefinitions
					? "Obrni kartici in poveži angleški izraz z njegovo razlago v angleščini. Poišči pomen, ne prevoda."
					: "Obrni kartici in poveži angleško besedo z ustrezno sliko."}{" "}
				Ta vaja se ne ocenjuje z zvezdicami.
			</p>
			<p className="memory__turns" role="status">
				Število potez: {turns} · Povezani pari: {solved.size}/
				{words.length}
			</p>
			{error && (
				<div className="game-audio-error" role="alert">
					<p>{error}</p>
					<button
						type="button"
						className="game-retry"
						onClick={() => {
							stopFeedback();
							if (lastWord) play(lastWord);
						}}
					>
						Poslušaj znova
					</button>
				</div>
			)}
			<div
				className={`memory__board${hasDefinitions ? " memory__board--definitions" : ""}`}
				role="group"
				aria-label={
					hasDefinitions
						? "Pari angleških izrazov in razlag"
						: "Kartice za igro spomin"
				}
			>
				{cards.map(renderCard)}
			</div>
		</main>
	);
}

export default MemoryGame;
