import { Link, useNavigate } from "react-router";
import { wordsById } from "../../data";
import { readingsById } from "../../data/readings";
import { getGameStars } from "../../game/scoring";
import { useWordAudio } from "../../hooks/useWordAudio";
import type { GameType } from "../../models/game";
import type { Lesson } from "../../models/lesson";
import type { LessonProgress } from "../../models/user";
import type { Word } from "../../models/word";
import "./LessonPage.css";

interface LessonPageProps {
	lesson: Lesson;
	number: number;
	progress?: LessonProgress;
}

const GAMES: {
	id: GameType;
	title: string;
	description: string;
	skill: string;
}[] = [
	{
		id: "matching",
		title: "Povezovanje besed",
		description: "Poveži angleške besede z njihovimi slovenskimi pomeni.",
		skill: "BESEDIŠČE",
	},
	{
		id: "grammar",
		title: "Slovnica v kontekstu",
		description: "Preberi stavek in izberi ustrezno dopolnitev.",
		skill: "SLOVNICA",
	},
	{
		id: "listening",
		title: "Slušno razumevanje",
		description: "Poslušaj angleško besedo in prepoznaj ustrezno sliko.",
		skill: "POSLUŠANJE",
	},
	{
		id: "memory",
		title: "Utrjevanje s pari",
		description:
			"Poveži slike in angleške besede ter spremljaj število potez.",
		skill: "PRIKLIC",
	},
];

function LessonPage({ lesson, number, progress }: LessonPageProps) {
	const navigate = useNavigate();
	const words = lesson.content.wordIds
		.map((id) => wordsById.get(id))
		.filter((word): word is Word => word !== undefined);
	const { play, playingWordId, error } = useWordAudio();
	const completed = GAMES.filter((game) => progress?.games?.[game.id]).length;
	const advanced = Boolean(lesson.cefr);
	const relatedReadingId: Record<string, string> = {
		"technology-b1": "screen-time",
		"travel-b1": "interrail",
		"future-careers-b2": "future-jobs",
		"school-exams-b2": "matura-stress",
	};
	const relatedReading = readingsById.get(relatedReadingId[lesson.id] ?? "");
	const activityDescriptions: Partial<Record<GameType, string>> = advanced
		? {
				matching:
					"Poveži angleške izraze z njihovimi slovenskimi pomeni. Preveri razumevanje besedišča svoje teme.",
				grammar:
					"Preberi resnično situacijo in izberi ustrezno slovnično obliko. Uporabi pravila modula v kontekstu.",
				listening:
					"Poslušaj celotno angleško poved in izberi angleško razlago ciljnega izraza. Razumi pomen v kontekstu.",
				memory: "Poveži angleški izraz z njegovo angleško razlago. Utrjuj priklic pomena, ne prepoznavanja slik.",
			}
		: {};
	return (
		<main className={`lesson${advanced ? " lesson--advanced" : ""}`}>
			<Link
				className="lesson__back"
				to={advanced ? "/lekcije" : "/lekcije/osnove"}
			>
				{advanced ? "Moduli B1–B2" : "Ponovitev osnov A1"}
			</Link>
			<header className="lesson__head">
				<div>
					<p className="lesson__eyebrow">
						{lesson.cefr ?? "A1"} ·{" "}
						{advanced ? "Tematski modul" : "Osnovna lekcija"}{" "}
						{String(number).padStart(2, "0")}
					</p>
					<h1 className="lesson__title" lang="en">
						{lesson.title}
					</h1>
					<p className="lesson__subtitle">
						{lesson.descriptionSl ??
							`${lesson.titleSl}. Preglej besedišče in pravila, nato preveri znanje z vajami.`}
					</p>
				</div>
				<div className="lesson__summary">
					<span>Opravljene vaje</span>
					<strong>
						{completed}
						<small> / {GAMES.length}</small>
					</strong>
					<span>
						{words.length} besed · {lesson.content.grammar.length}{" "}
						slovničnih nalog
					</span>
				</div>
			</header>
			<div className="lesson__section-title">
				<h2>Besedišče</h2>
				<span>
					{advanced
						? "Angleške razlage in primeri rabe · slovenski pomeni"
						: "Angleško / slovensko · poslušaj izgovarjavo"}
				</span>
			</div>
			<section
				className="lesson__words"
				aria-label="Besedišče učne enote"
			>
				{words.map((word) => (
					<article key={word.id} className="word-card">
						<div>
							<strong className="word-card__en" lang="en">
								{word.en}
							</strong>
							{word.definitionEn && (
								<p className="word-card__definition" lang="en">
									{word.definitionEn}
								</p>
							)}
							<span className="word-card__sl" lang="sl">
								{word.sl}
							</span>
							{word.exampleEn && (
								<p className="word-card__example" lang="en">
									{word.exampleEn}
								</p>
							)}
						</div>
						<button
							className={`word-card__say${playingWordId === word.id ? " word-card__say--playing" : ""}`}
							onClick={() => play(word)}
							aria-label={`Poslušaj izgovarjavo: ${word.en}`}
							aria-pressed={playingWordId === word.id}
						>
							<svg
								viewBox="0 0 24 24"
								fill="none"
								aria-hidden="true"
							>
								<path d="m11 5-6 4H2v6h3l6 4V5ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
							</svg>
						</button>
					</article>
				))}
			</section>
			{error && (
				<p className="lesson__audio-error" role="alert">
					{error}
				</p>
			)}
			{lesson.content.grammarHints.length > 0 && (
				<div className="lesson__section-title">
					<h2>Jezikovna pravila</h2>
					<span>Razlaga in primeri uporabe</span>
				</div>
			)}
			{lesson.content.grammarHints.map((hint) => (
				<section key={hint.id} className="lesson__rule">
					<h3 className="lesson__rule-title">{hint.titleSl}</h3>
					<p className="lesson__rule-text">{hint.explanationSl}</p>
					{hint.rows && (
						<div className="lesson__table-wrap">
							<table className="lesson__rule-table">
								<tbody>
									{hint.rows.map((row) => (
										<tr key={row.pattern}>
											<th scope="row">{row.label}</th>
											<td>
												<strong lang="en">
													{row.pattern}
												</strong>
											</td>
											<td
												className="lesson__rule-example"
												lang="en"
											>
												{row.example}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</section>
			))}
			<div className="lesson__section-title">
				<h2>Preveri in utrdi znanje</h2>
				<span>Za zaključek učne enote opravi vse štiri vaje.</span>
			</div>
			<section className="lesson__games" aria-label="Vaje učne enote">
				{GAMES.map((game, index) => {
					const result = progress?.games?.[game.id];
					const stars =
						result && game.id !== "memory"
							? getGameStars(result)
							: null;
					return (
						<article key={game.id} className="game-card">
							<div className="game-card__top">
								<span className="game-card__number">
									{String(index + 1).padStart(2, "0")}
								</span>
								<span className="game-card__skill">
									{game.skill}
								</span>
							</div>
							<h3 className="game-card__title">{game.title}</h3>
							<p className="game-card__description">
								{activityDescriptions[game.id] ??
									game.description}
							</p>
							<div className="game-card__meta">
								<span>
									{result
										? stars === null
											? "Opravljeno · brez ocenjevanja"
											: `Opravljeno · ${stars}/3 zvezdic`
										: "Še ni opravljeno"}
								</span>
								<button
									className="game-card__play"
									data-ui-sound
									onClick={() =>
										navigate(
											`/lekcija/${lesson.id}/igra/${game.id}`,
										)
									}
								>
									{result ? "Ponovi vajo" : "Začni vajo"}
								</button>
							</div>
						</article>
					);
				})}
			</section>
			{relatedReading && (
				<aside className="lesson__related-reading">
					<div>
						<p className="lesson__eyebrow">BRANJE V KONTEKSTU</p>
						<h2 lang="en">{relatedReading.title}</h2>
						<p>
							{relatedReading.titleSl} · {relatedReading.level} ·{" "}
							{relatedReading.questions.length} vprašanj. Poveži
							učno temo z daljšim besedilom in razlago odgovorov.
						</p>
					</div>
					<Link
						className="secondary-button"
						to={`/branje/${relatedReading.id}`}
					>
						Odpri povezano branje
					</Link>
				</aside>
			)}
			<p className="lesson__grading-note">
				Ocena učne enote temelji na povprečni natančnosti prvih
				odgovorov pri povezovanju, slovnici in poslušanju. Vaja s pari
				je potrebna za zaključek, vendar ne vpliva na oceno.
			</p>
		</main>
	);
}
export default LessonPage;
