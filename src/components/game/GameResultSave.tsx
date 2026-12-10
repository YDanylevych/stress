import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { getGameStars } from "../../game/scoring";
import { useGameResultSave } from "../../hooks/useGameResultSave";
import type { GameResult as GameResultData } from "../../models/game";
import type { MistakeKind } from "../../models/mistake";
import { useProgress } from "../../hooks/useProgress";
import GameResult from "./GameResult";

interface GameResultSaveProps {
	title: string;
	className: string;
	lessonId: string;
	result: GameResultData;
	onReplay: () => void;
	// Napačno odgovorjene besede ali vaje, ki gredo v pregled napak
	mistakeKind?: MistakeKind;
	mistakeItemIds?: readonly string[];
}

function GameResultSave({
	title,
	className,
	lessonId,
	result,
	onReplay,
	mistakeKind,
	mistakeItemIds,
}: GameResultSaveProps) {
	const navigate = useNavigate();
	const { saveGame, recordMistakes } = useProgress();
	const [mistakeStatus, setMistakeStatus] = useState<
		"idle" | "saving" | "saved" | "error"
	>("idle");
	const mistakesRecorded = useRef(false);
	const mistakesPending = useRef(false);
	const mounted = useRef(true);
	const [mistakeInputs] = useState(() =>
		mistakeKind
			? (mistakeItemIds ?? []).map((itemId) => ({
					kind: mistakeKind,
					itemId,
					lessonId,
					game: result.gameType,
				}))
			: [],
	);
	const saveMistakes = useCallback(async () => {
		if (
			!mistakeInputs.length ||
			mistakesRecorded.current ||
			mistakesPending.current
		)
			return;
		mistakesPending.current = true;
		setMistakeStatus("saving");
		try {
			await recordMistakes(mistakeInputs);
			mistakesRecorded.current = true;
			if (mounted.current) setMistakeStatus("saved");
		} catch {
			if (mounted.current) setMistakeStatus("error");
		} finally {
			mistakesPending.current = false;
		}
	}, [mistakeInputs, recordMistakes]);
	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, []);
	const { status, savedResult, save, retry } = useGameResultSave(
		result,
		(attempt, attemptId) => saveGame(lessonId, attempt, attemptId),
	);

	useEffect(() => {
		void save();
	}, [save]);

	// The existing service writes the mistake list as one atomic batch.
	// Retry only after failure; successful batches are not submitted again.
	useEffect(() => {
		void Promise.resolve().then(saveMistakes);
	}, [saveMistakes]);
	const pending =
		status === "idle" ||
		status === "saving" ||
		(mistakeInputs.length > 0 &&
			(mistakeStatus === "idle" || mistakeStatus === "saving"));

	return (
		<main className={`game-screen ${className}`}>
			<GameResult
				title={title}
				stars={getGameStars(result)}
				shellsGained={savedResult?.shellsGained}
				firstTryCorrect={result.firstTryCorrect}
				total={result.totalItems}
				turns={
					result.gameType === "memory"
						? result.totalItems + result.memoryMismatches
						: undefined
				}
				actionsDisabled={pending}
				onReplay={onReplay}
				onBack={() => navigate(`/lekcija/${lessonId}`)}
			/>
			{status === "saving" && (
				<p className="game-save-status" role="status">
					Shranjevanje rezultata…
				</p>
			)}
			{mistakeStatus === "saving" && (
				<p className="game-save-status" role="status">
					Shranjevanje napak za osebno ponavljanje…
				</p>
			)}
			{mistakeStatus === "error" && (
				<div className="game-save-error">
					<p role="alert">
						Napak ni bilo mogoče dodati v osebni pregled. Rezultat
						vaje se shranjuje ločeno.
					</p>
					<button
						type="button"
						className="game-retry"
						onClick={() => void saveMistakes()}
					>
						Ponovi shranjevanje napak
					</button>
				</div>
			)}
			{status === "error" && (
				<div className="game-save-error">
					<p className="auth-error" role="alert">
						Rezultata ni bilo mogoče shraniti. Pred odhodom poskusi
						znova; sicer rezultat te vaje morda ne bo upoštevan v
						napredku.
					</p>
					<button
						type="button"
						data-ui-sound
						className="game-retry"
						onClick={() => void retry()}
					>
						Poskusi znova
					</button>
				</div>
			)}
		</main>
	);
}

export default GameResultSave;
