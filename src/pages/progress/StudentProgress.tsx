import { Link } from "react-router";
import { useProgress } from "../../hooks/useProgress";
import { useStudySummary } from "../../hooks/useStudySummary";
import { lessons } from "../../data/lessons";
import { readings } from "../../data/readings";
import { REQUIRED_GAMES } from "../../models/game";
import { summarizePractice, summarizeReadings } from "../home/studyMetrics";
import StudyIcon from "../home/StudyIcon";
import "../home/Roadmap.css";
import "./StudentProgress.css";

const ACTIVITY_LABELS = {
	matching: "Povezovanje",
	grammar: "Slovnica",
	listening: "Poslušanje",
	memory: "Spomin",
};

export default function StudentProgress() {
	const { user } = useProgress();
	const { readingResource, mistakeResource, retry } = useStudySummary();
	const practice = summarizePractice(lessons, user?.lessonProgress ?? {});
	const readingSummary =
		readingResource.status === "ready"
			? summarizeReadings(readings, readingResource.data)
			: null;
	const lessonPercent = lessons.length
		? Math.round((practice.completedLessons / lessons.length) * 100)
		: 0;

	return (
		<main className="student-page student-progress">
			<header className="page-heading student-progress__heading">
				<div>
					<p className="eyebrow">OSEBNI PREGLED</p>
					<h1>Tvoj napredek je viden.</h1>
					<p>
						Zaključene vaje, najboljši rezultati in vprašanja za
						ponovitev. Vse na enem mestu.
					</p>
				</div>
				<Link
					className="primary-button"
					to={
						practice.nextLesson
							? `/lekcija/${practice.nextLesson.id}`
							: "/lekcije"
					}
				>
					{practice.nextLesson ? "Nadaljuj učenje" : "Preglej module"}
				</Link>
			</header>

			<section
				className="progress-overview"
				aria-label="Povzetek učnih rezultatov"
			>
				<div className="progress-overview__main">
					<p className="eyebrow">ZAKLJUČENI MODULI</p>
					<strong>
						{practice.completedLessons}
						<span> / {lessons.length}</span>
					</strong>
					<div
						className="progress-overview__bar"
						role="progressbar"
						aria-label="Delež zaključenih modulov"
						aria-valuemin={0}
						aria-valuemax={100}
						aria-valuenow={lessonPercent}
					>
						<span style={{ width: `${lessonPercent}%` }} />
					</div>
					<p>{lessonPercent}% učnega načrta B1–B2</p>
				</div>
				<div className="progress-overview__metrics">
					<div>
						<span>Shranjene vaje</span>
						<strong>
							{practice.completedActivities}
							<small> / {practice.totalActivities}</small>
						</strong>
						<p>Štiri dejavnosti v vsakem modulu</p>
					</div>
					<div>
						<span>Pravilnost prvih odgovorov</span>
						<strong>
							{practice.accuracy === null
								? "—"
								: `${practice.accuracy}%`}
						</strong>
						<p>
							{practice.total
								? `${practice.correct} od ${practice.total} odgovorov v najboljših rezultatih`
								: "Na voljo po prvi ocenjeni vaji"}
						</p>
					</div>
				</div>
			</section>

			{practice.completedActivities === 0 &&
				practice.completedLessons === 0 && (
					<section className="progress-welcome">
						<span>
							<StudyIcon name="book" />
						</span>
						<div>
							<h2>Prva vaja je dober začetek.</h2>
							<p>
								Tukaj se bodo prikazali tvoji shranjeni
								rezultati. Izberi katerikoli tematski modul ali
								besedilo za branje.
							</p>
						</div>
						<Link className="secondary-button" to="/lekcije">
							Izberi modul
						</Link>
					</section>
				)}

			<section
				className="progress-lessons"
				aria-labelledby="progress-lessons-title"
			>
				<header className="progress-section-header">
					<div>
						<p className="eyebrow">TEMATSKI MODULI B1–B2</p>
						<h2 id="progress-lessons-title">
							Znanje v štirih temah.
						</h2>
					</div>
					<Link to="/lekcije">Vsi moduli</Link>
				</header>
				{practice.progression.some(
					({ lesson, status }) =>
						status === "done" &&
						!user?.lessonProgress[lesson.id]?.games,
				) && (
					<p className="progress-legacy-note">
						Nekatere starejše lekcije imajo shranjen status
						zaključka brez podrobnosti posameznih vaj. Te
						podrobnosti niso prikazane kot novi rezultati.
					</p>
				)}
				<div className="progress-table-wrap">
					<table className="progress-lessons__table">
						<caption className="progress-visually-hidden">
							Shranjeni rezultati štirih dejavnosti za vsako
							lekcijo
						</caption>
						<thead>
							<tr>
								<th scope="col">Modul</th>
								{REQUIRED_GAMES.map((kind) => (
									<th key={kind} scope="col">
										{ACTIVITY_LABELS[kind]}
									</th>
								))}
								<th scope="col">Status</th>
							</tr>
						</thead>
						<tbody>
							{practice.progression.map(({ lesson, status }) => (
								<tr key={lesson.id}>
									<th scope="row">
										{status === "locked" ? (
											<span lang="en">
												{lesson.title}
											</span>
										) : (
											<Link
												lang="en"
												to={`/lekcija/${lesson.id}`}
											>
												{lesson.title}
											</Link>
										)}
										<span>
											{lesson.cefr
												? `${lesson.cefr} · `
												: ""}
											{lesson.titleSl}
										</span>
									</th>
									{REQUIRED_GAMES.map((kind) => {
										const result =
											user?.lessonProgress[lesson.id]
												?.games?.[kind];
										return (
											<td key={kind}>
												{result ? (
													<span className="progress-activity progress-activity--done">
														<StudyIcon name="check" />
														<span className="progress-visually-hidden">
															Opravljeno
														</span>
													</span>
												) : (
													<span
														className="progress-activity"
														aria-label={
															status === "done" &&
															!user
																?.lessonProgress[
																lesson.id
															]?.games
																? "Podrobnost starejšega rezultata ni shranjena"
																: "Ni opravljeno"
														}
													>
														—
													</span>
												)}
											</td>
										);
									})}
									<td>
										<span
											className={`progress-lesson-status progress-lesson-status--${status}`}
										>
											{status === "done"
												? "Zaključeno"
												: status === "locked"
													? "Zaklenjeno"
													: "Na voljo"}
										</span>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<p className="progress-foundation-link">
				Osnovne lekcije A1 so ločene od tega pregleda.{" "}
				<Link to="/lekcije/osnove">Odpri izbirno ponovitev osnov</Link>
			</p>
			<div className="progress-details">
				<section
					className="progress-readings"
					aria-labelledby="progress-readings-title"
				>
					<header className="progress-section-header">
						<div>
							<p className="eyebrow">BRALNO RAZUMEVANJE</p>
							<h2 id="progress-readings-title">
								Razumevanje v številkah.
							</h2>
						</div>
					</header>
					{readingResource.status === "loading" ? (
						<p className="progress-resource-state" role="status">
							Nalaganje rezultatov branja…
						</p>
					) : readingResource.status === "error" ? (
						<div
							className="progress-resource-state progress-resource-state--error"
							role="alert"
						>
							<p>Rezultatov branja ni bilo mogoče naložiti.</p>
							<button
								className="secondary-button"
								onClick={retry}
							>
								Poskusi znova
							</button>
						</div>
					) : (
						<>
							<div className="progress-reading-summary">
								<strong>
									{readingSummary?.completed.length}
									<span> / {readings.length} besedil</span>
								</strong>
								<span>
									{readingSummary?.accuracy === null
										? "Začni s prvim besedilom"
										: `${readingSummary?.accuracy}% pravilnih odgovorov v najboljših rezultatih`}
								</span>
							</div>
							<div className="progress-reading-list">
								{readings.map((reading) => {
									const item = readingSummary?.completed.find(
										(entry) =>
											entry.reading.id === reading.id,
									);
									return (
										<Link
											key={reading.id}
											to={`/branje/${reading.id}`}
										>
											<div>
												<span className="progress-reading-level">
													{reading.level}
												</span>
												<h3 lang="en">
													{reading.title}
												</h3>
											</div>
											<span
												className={
													item
														? "progress-reading-score"
														: "progress-reading-unstarted"
												}
											>
												{item
													? `${item.result.correct} / ${item.result.total}`
													: "Ni opravljeno"}
											</span>
										</Link>
									);
								})}
							</div>
						</>
					)}
				</section>

				<aside
					className="progress-review"
					aria-labelledby="progress-review-title"
				>
					<span className="progress-review__icon">
						<StudyIcon name="review" />
					</span>
					<p className="eyebrow">OSEBNO PONAVLJANJE</p>
					<h2 id="progress-review-title">
						Osredotoči se na tisto, kar potrebuješ.
					</h2>
					{mistakeResource.status === "loading" ? (
						<p role="status">Nalaganje osebnih napak…</p>
					) : mistakeResource.status === "error" ? (
						<div role="alert">
							<p>Osebnih napak ni bilo mogoče naložiti.</p>
							<button
								className="secondary-button"
								onClick={retry}
							>
								Poskusi znova
							</button>
						</div>
					) : (
						<>
							<strong className="progress-review__count">
								{mistakeResource.data.length}
								<span> za ponovitev</span>
							</strong>
							<p>
								{mistakeResource.data.length
									? "Seznam povezuje besede, slovnične vaje in vprašanja iz branja, pri katerih si se zmotil."
									: "Trenutno ni shranjenih napak. Ko se pri zaključeni vaji zmotiš, dobiš priložnost za ciljno ponovitev."}
							</p>
							<Link className="primary-button" to="/napake">
								Odpri osebne napake
							</Link>
						</>
					)}
					<p className="progress-review__note">
						Pravilen odgovor pri ponavljanju odstrani napako s
						seznama.
					</p>
				</aside>
			</div>
			<p className="progress-data-note">
				Rezultati so shranjeni v tvojem računu. Pravilnost vaj je
				izračunana iz prvih odgovorov najboljših shranjenih poskusov;
				spomin ni ocenjena dejavnost. Prikaz ne meri časa ali
				neprekinjenosti učenja.
			</p>
		</main>
	);
}
