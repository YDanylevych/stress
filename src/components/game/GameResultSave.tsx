import { useEffect, useRef } from "react";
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
	const mistakesRecorded = useRef(false);
	const { status, savedResult, save, retry } = useGameResultSave(
		result,
		(attempt, attemptId) => saveGame(lessonId, attempt, attemptId),
	);

	useEffect(() => {
		void save();
	}, [save]);

	// Napake shranimo enkrat na konec igre; neuspeh ne vpliva na rezultat igre
	useEffect(() => {
		if (mistakesRecorded.current || !mistakeKind || !mistakeItemIds?.length)
			return;
		mistakesRecorded.current = true;
		recordMistakes(
			mistakeItemIds.map((itemId) => ({
				kind: mistakeKind,
				itemId,
				lessonId,
				game: result.gameType,
			})),
		).catch((error: unknown) => {
			console.warn("Napak ni bilo mogoče shraniti.", error);
		});
	}, [
		mistakeKind,
		mistakeItemIds,
		lessonId,
		result.gameType,
		recordMistakes,
	]);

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
				onReplay={onReplay}
				onBack={() => navigate(`/lekcija/${lessonId}`)}
			/>
			{status === "saving" && (
				<p className="game-save-status" role="status">
					Shranjevanje rezultata…
				</p>
			)}
			{status === "error" && (
				<div className="game-save-error">
					<p className="auth-error" role="alert">
						Rezultata ni bilo mogoče shraniti.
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
