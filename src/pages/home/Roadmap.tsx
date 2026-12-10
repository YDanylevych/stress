import { useRef, useState } from "react";
import { Link } from "react-router";
import { levels } from "../../data/levels";
import type { Lesson } from "../../models/lesson";
import type { LessonProgress } from "../../models/user";
import { REQUIRED_GAMES } from "../../models/game";
import { normalizeLessonTitle, summarizePractice } from "./studyMetrics";
import StudyIcon from "./StudyIcon";
import "./Roadmap.css";

interface RoadmapProps {
	lessons: Lesson[];
	progress: Record<string, LessonProgress>;
	displayName?: string;
	foundation?: boolean;
	onSelectLesson: (lessonId: string) => void;
}

const STATUS_FILTERS = [
	{ id: "all", label: "Vse lekcije" },
	{ id: "available", label: "Dostopne" },
	{ id: "completed", label: "Zaključene" },
] as const;

function Roadmap({
	lessons,
	progress,
	onSelectLesson,
	foundation = false,
}: RoadmapProps) {
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] =
		useState<(typeof STATUS_FILTERS)[number]["id"]>("all");
	const searchInput = useRef<HTMLInputElement>(null);
	const summary = summarizePractice(lessons, progress);
	const query = normalizeLessonTitle(search);
	const hasFilters = query !== "" || statusFilter !== "all";
	const lessonLevels = [
		...new Set(lessons.map((lesson) => lesson.level)),
	].sort((a, b) => a - b);
	const visible = summary.progression.filter(
		({ lesson, status }) =>
			(statusFilter === "all" ||
				(statusFilter === "available" && status !== "locked") ||
				(statusFilter === "completed" && status === "done")) &&
			[lesson.title, lesson.titleSl].some((title) =>
				normalizeLessonTitle(title).includes(query),
			),
	);

	function clearSearch() {
		setSearch("");
		searchInput.current?.focus();
	}
	function resetFilters() {
		setStatusFilter("all");
		clearSearch();
	}

	return (
		<main className="student-page lesson-catalogue">
			<header className="page-heading lesson-catalogue__heading">
				<div>
					<p className="eyebrow">
						{foundation
							? "IZBIRNO UTRJEVANJE"
							: "TEMATSKI MODULI B1–B2"}
					</p>
					<h1>
						{foundation
							? "Ponovitev osnov A1"
							: "Angleščina za resnične situacije."}
					</h1>
					<p>
						{foundation
							? "Izbirne osnovne lekcije so ločene od glavnih modulov B1–B2. Ponovi besedišče in slovnico, kadar potrebuješ dodatno utrditev."
							: "Tehnologija, potovanja, poklicna prihodnost in matura. Izberi katerikoli modul ter poveži zahtevnejše besedišče s slovnico in razumevanjem pomena."}
					</p>
				</div>
				<Link to="/napredek" className="secondary-button">
					<StudyIcon name="chart" />
					Moj napredek
				</Link>
			</header>

			<div className="catalogue-summary">
				<span className="catalogue-summary__icon">
					<StudyIcon name="book" />
				</span>
				<div>
					<strong>
						{summary.completedLessons} od {lessons.length}{" "}
						zaključenih lekcij
					</strong>
					<p>
						{foundation
							? "Osnovne lekcije ohranijo zaporedno odpiranje. Glavni moduli B1–B2 so dostopni neodvisno."
							: "Vsi štirje moduli so odprti od začetka. Za zaključek posameznega modula opravi vse štiri vaje."}
					</p>
				</div>
				<div
					className="catalogue-summary__bar"
					role="progressbar"
					aria-label="Zaključene lekcije"
					aria-valuemin={0}
					aria-valuemax={lessons.length}
					aria-valuenow={summary.completedLessons}
				>
					<span
						style={{
							width: `${lessons.length ? (summary.completedLessons / lessons.length) * 100 : 0}%`,
						}}
					/>
				</div>
			</div>

			<form
				className="catalogue-tools"
				role="search"
				aria-label="Iskanje lekcij"
				onSubmit={(event) => event.preventDefault()}
			>
				<div className="catalogue-search">
					<label htmlFor="lesson-search">Poišči lekcijo</label>
					<div className="catalogue-search__input">
						<StudyIcon name="search" />
						<input
							ref={searchInput}
							id="lesson-search"
							type="search"
							placeholder="Angleški ali slovenski naslov"
							autoComplete="off"
							aria-controls="lesson-search-results"
							value={search}
							onChange={(event) => setSearch(event.target.value)}
						/>
						{search !== "" && (
							<button type="button" onClick={clearSearch}>
								Počisti
							</button>
						)}
					</div>
				</div>
				<div className="catalogue-filters">
					<span>Status lekcije</span>
					<div role="group" aria-label="Status lekcije">
						{STATUS_FILTERS.map((filter) => (
							<button
								key={filter.id}
								type="button"
								aria-pressed={statusFilter === filter.id}
								aria-controls="lesson-search-results"
								onClick={() => setStatusFilter(filter.id)}
							>
								{filter.label}
							</button>
						))}
					</div>
				</div>
			</form>
			<p className="catalogue-result-count" role="status">
				Prikazanih {visible.length} od {lessons.length} lekcij
			</p>

			<div id="lesson-search-results">
				{visible.length === 0 ? (
					<section className="catalogue-empty">
						<StudyIcon name="search" />
						<h2>Ni ustreznih lekcij.</h2>
						<p>
							{query
								? "Poskusi z drugim naslovom ali spremeni status lekcije."
								: statusFilter === "completed"
									? "Zaključi prvo lekcijo in prikazana bo tukaj."
									: "Za izbrani status trenutno ni lekcij."}
						</p>
						{hasFilters && (
							<button
								className="secondary-button"
								type="button"
								onClick={resetFilters}
							>
								Ponastavi filtre
							</button>
						)}
					</section>
				) : (
					lessonLevels.map((level) => {
						const entries = visible.filter(
							(entry) => entry.lesson.level === level,
						);
						if (!entries.length) return null;
						return (
							<section
								className="catalogue-level"
								key={level}
								aria-labelledby={`level-${level}`}
							>
								<header>
									<span>
										{foundation
											? "A1"
											: (entries[0].lesson.cefr ??
												`NIVO ${level}`)}
									</span>
									<h2 id={`level-${level}`}>
										{foundation
											? `Osnovni sklop ${level}`
											: (levels.find(
													(entry) =>
														entry.id === level,
												)?.titleSl ??
												`Učni sklop ${level}`)}
									</h2>
								</header>
								<div className="catalogue-grid">
									{entries.map(({ lesson, status }) => {
										const completed = REQUIRED_GAMES.filter(
											(kind) =>
												progress[lesson.id]?.games?.[
													kind
												],
										).length;
										const locked = status === "locked";
										const missingDetails =
											status === "done" &&
											!progress[lesson.id]?.games;
										return (
											<article
												key={lesson.id}
												className={`catalogue-card catalogue-card--${status}`}
											>
												<div className="catalogue-card__top">
													<span className="catalogue-card__symbol">
														<StudyIcon
															name={
																locked
																	? "lock"
																	: status ===
																		  "done"
																		? "check"
																		: "book"
															}
														/>
													</span>
													<span className="catalogue-card__cefr">
														{lesson.cefr ?? "A1"}
													</span>
													<span
														className={`catalogue-status catalogue-status--${status}`}
													>
														{locked
															? "Zaklenjeno"
															: status === "done"
																? "Zaključeno"
																: "Na voljo"}
													</span>
												</div>
												<h3 lang="en">
													{lesson.title}
												</h3>
												<p className="catalogue-card__translation">
													{lesson.titleSl}
												</p>
												{lesson.descriptionSl && (
													<p className="catalogue-card__description">
														{lesson.descriptionSl}
													</p>
												)}
												<p className="catalogue-card__meta">
													{
														lesson.content.wordIds
															.length
													}{" "}
													izrazov ·{" "}
													{
														lesson.content.grammar
															.length
													}{" "}
													slovničnih nalog
												</p>
												{lesson.cefr &&
													lesson.content.grammarHints
														.length > 0 && (
														<p className="catalogue-card__grammar">
															{lesson.content.grammarHints
																.map(
																	(hint) =>
																		hint.titleSl,
																)
																.join(" · ")}
														</p>
													)}
												<div className="catalogue-card__progress">
													<span>
														{missingDetails
															? "Podrobnosti starejšega rezultata niso shranjene"
															: `${completed} / 4 opravljene vaje`}
													</span>
													{!missingDetails && (
														<div
															role="progressbar"
															aria-label={`Opravljene vaje: ${lesson.title}`}
															aria-valuemin={0}
															aria-valuemax={4}
															aria-valuenow={
																completed
															}
														>
															<span
																style={{
																	width: `${(completed / 4) * 100}%`,
																}}
															/>
														</div>
													)}
												</div>
												<button
													className={
														locked
															? "secondary-button"
															: status ===
																  "current"
																? "primary-button"
																: "secondary-button"
													}
													type="button"
													disabled={locked}
													onClick={() =>
														onSelectLesson(
															lesson.id,
														)
													}
													aria-label={
														locked
															? `${lesson.title}: najprej zaključi prejšnjo lekcijo`
															: `Odpri lekcijo ${lesson.title}`
													}
												>
													{locked
														? "Najprej prejšnja lekcija"
														: status === "done"
															? "Ponovi lekcijo"
															: completed > 0
																? "Nadaljuj lekcijo"
																: "Začni lekcijo"}
												</button>
											</article>
										);
									})}
								</div>
							</section>
						);
					})
				)}
			</div>
			<p className="catalogue-course-link">
				{foundation
					? "Pripravljen na zahtevnejše teme?"
					: "Potrebuješ osvežitev osnov?"}{" "}
				<Link to={foundation ? "/lekcije" : "/lekcije/osnove"}>
					{foundation
						? "Nazaj na module B1–B2"
						: "Izbirna ponovitev osnov A1"}
				</Link>
			</p>
			<aside className="catalogue-reading-note">
				<StudyIcon name="reading" />
				<div>
					<h2>Želiš več konteksta?</h2>
					<p>
						Besedila B1–B2 o tehnologiji, potovanjih, šoli in
						prihodnosti so dostopna neodvisno od napredka pri
						lekcijah.
					</p>
				</div>
				<Link className="secondary-button" to="/branje">
					Odpri branje
				</Link>
			</aside>
		</main>
	);
}

export default Roadmap;
