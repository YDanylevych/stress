import { Link } from "react-router";
import "./Game.css";
import type { LessonStars } from "../../models/game";
import { plural } from "../../utils/plural";

interface GameResultProps {
	title: string;
	stars: LessonStars | null;
	shellsGained?: number;
	firstTryCorrect: number | null;
	total: number;
	turns?: number;
	onReplay: () => void;
	onBack: () => void;
	actionsDisabled?: boolean;
}
const MESSAGES: Record<LessonStars, string> = {
	1: "Ponovi vajo in se osredotoči na naloge, pri katerih si potreboval več poskusov.",
	2: "Za večjo natančnost ponovno preglej besedišče ali pravila učne enote.",
	3: "Znanje lahko utrdiš s ponovitvijo ali nadaljuješ z naslednjo vajo učne enote.",
};
function GameResult({
	title,
	stars,
	shellsGained,
	firstTryCorrect,
	total,
	turns,
	onReplay,
	onBack,
	actionsDisabled = false,
}: GameResultProps) {
	const isMemory = turns !== undefined;
	return (
		<section className="game-result" aria-live="polite">
			<p className="game-result__eyebrow">{title}</p>
			<h1 className="game-result__title">Vaja je zaključena</h1>
			{isMemory ? (
				<dl className="game-result__turns">
					<dt>Poteze za povezavo {total} parov</dt>
					<dd>{turns}</dd>
				</dl>
			) : (
				stars !== null && (
					<dl className="game-result__turns">
						<dt>Ocena vaje</dt>
						<dd>
							{stars}
							<small> / 3</small>
						</dd>
					</dl>
				)
			)}
			{!isMemory && firstTryCorrect !== null && (
				<p className="game-result__score">
					Pravilno v prvem poskusu:{" "}
					<strong>
						{firstTryCorrect} / {total}
					</strong>
				</p>
			)}
			<p className="game-result__recommendation">
				{isMemory
					? "Vsi pari so povezani. Število potez ne vpliva na oceno učne enote."
					: stars !== null
						? MESSAGES[stars]
						: "Vrni se na učno enoto in izberi naslednjo vajo."}
			</p>
			{!isMemory &&
				(actionsDisabled ? (
					<span className="game-result__review" aria-disabled="true">
						Osebni pregled napak bo na voljo po shranjevanju.
					</span>
				) : (
					<Link className="game-result__review" to="/napake">
						Odpri osebni pregled napak
					</Link>
				))}
			{shellsGained !== undefined && (
				<p className="game-result__shells">
					Pridobljeno:{" "}
					{plural(shellsGained, [
						"školjka",
						"školjki",
						"školjke",
						"školjk",
					])}
				</p>
			)}
			<div className="game-result__actions">
				<button
					type="button"
					className="game-result__replay"
					data-ui-sound
					disabled={actionsDisabled}
					onClick={onReplay}
				>
					Ponovi vajo
				</button>
				<button
					type="button"
					className="game-result__back"
					data-ui-sound
					disabled={actionsDisabled}
					onClick={onBack}
				>
					Nazaj na učno enoto
				</button>
			</div>
		</section>
	);
}
export default GameResult;
