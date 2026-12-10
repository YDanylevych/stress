import atlasConstellation from "../../assets/atlas-constellation.svg";
import { Link } from "react-router";
import { useProgress } from "../../hooks/useProgress";
import { useStudySummary } from "../../hooks/useStudySummary";
import { lessons } from "../../data/lessons";
import { readings } from "../../data/readings";
import StudyIcon from "./StudyIcon";
import { summarizePractice, summarizeReadings } from "./studyMetrics";
import "./Roadmap.css";
import "./Dashboard.css";

export default function Dashboard() {
	const { user } = useProgress();
	const { readingResource, mistakeResource, retry } = useStudySummary();
	const practice = summarizePractice(lessons, user?.lessonProgress ?? {});
	const readingSummary =
		readingResource.status === "ready"
			? summarizeReadings(readings, readingResource.data)
			: null;
	const name = user?.firstName || user?.displayName?.split(" ")[0];
	const hasError =
		readingResource.status === "error" ||
		mistakeResource.status === "error";
	const nextReading = readingSummary?.nextReading ?? readings[0];

	return (
		<main className="student-page student-dashboard">
			<header className="page-heading">
				<p className="eyebrow">ANGLEŠČINA ZA TVOJ NASLEDNJI KORAK</p>
				<h1>
					{name ? `Živjo, ${name}.` : "Tvoj prostor za angleščino."}
				</h1>
				<p>Utrdi znanje. Razumi več. Izberi svoj naslednji korak.</p>
			</header>

			<section
				className="student-dashboard__hero"
				aria-labelledby="dashboard-focus-title"
			>
				<div className="dashboard-sky" aria-hidden="true">
					<img src={atlasConstellation} alt="" />
				</div>
				<div className="dashboard-focus">
					<p className="eyebrow">TVOJ UČNI FOKUS</p>
					<h2 id="dashboard-focus-title">
						Majhni koraki.
						<br />
						Več samozavesti.
					</h2>
					<p>
						Angleščina za tehnologijo, potovanja, poklicne načrte in
						maturo. Izberi modul B1–B2, ki te zanima, in uporabi
						znanje v kontekstu.
					</p>
					<div className="dashboard-focus__actions">
						<Link
							className="primary-button"
							to={
								practice.nextLesson
									? `/lekcija/${practice.nextLesson.id}`
									: "/lekcije"
							}
						>
							{practice.nextLesson
								? "Nadaljuj učenje"
								: "Ponovi znanje"}
						</Link>
						<Link className="dashboard-text-link" to="/branje">
							Razišči branje B1–B2
						</Link>
					</div>
				</div>
				<div className="dashboard-next">
					<span className="dashboard-next__icon">
						<StudyIcon name="book" />
					</span>
					<p className="eyebrow">
						{practice.nextLesson
							? "PREDLAGANI MODUL"
							: "TVOJ UČNI NAČRT"}
					</p>
					<h3 lang="en">
						{practice.nextLesson?.title ?? "Moduli zaključeni"}
					</h3>
					<p>
						{practice.nextLesson?.titleSl ??
							"Vsi moduli so zaključeni. Izberi temo za ponovitev."}
					</p>
					<div className="dashboard-next__bottom">
						<span>
							{practice.nextLesson
								? `${practice.nextLesson.cefr ?? "B1–B2"} · ${practice.nextLesson.content.wordIds.length} izrazov · 4 vaje`
								: `${practice.completedLessons} zaključenih lekcij`}
						</span>
						<StudyIcon name="headphones" />
					</div>
				</div>
			</section>

			<section
				className="dashboard-metrics"
				aria-label="Tvoj učni pregled"
			>
				<div className="dashboard-metric">
					<span className="dashboard-metric__label">
						Zaključeni moduli
					</span>
					<strong>
						{practice.completedLessons}
						<small> / {lessons.length}</small>
					</strong>
					<span>Tematski moduli B1–B2</span>
				</div>
				<div className="dashboard-metric">
					<span className="dashboard-metric__label">
						Pravilnost prvih odgovorov
					</span>
					<strong>
						{practice.accuracy === null
							? "—"
							: `${practice.accuracy}%`}
					</strong>
					<span>
						{practice.total > 0
							? "Po najboljših ocenjenih rezultatih"
							: "Prikaz po prvi ocenjeni vaji"}
					</span>
				</div>
				<div className="dashboard-metric">
					<span className="dashboard-metric__label">
						Zaključena branja
					</span>
					<strong>
						{readingResource.status === "loading"
							? "…"
							: readingResource.status === "error"
								? "—"
								: readingSummary?.completed.length}
						<small> / {readings.length}</small>
					</strong>
					<span>
						{readingResource.status === "loading"
							? "Nalaganje rezultatov…"
							: readingResource.status === "error"
								? "Podatki trenutno niso na voljo"
								: "Besedila na aktualne teme"}
					</span>
				</div>
				<div className="dashboard-metric">
					<span className="dashboard-metric__label">
						Za ponovitev
					</span>
					<strong>
						{mistakeResource.status === "loading"
							? "…"
							: mistakeResource.status === "error"
								? "—"
								: mistakeResource.data.length}
					</strong>
					<span>
						{mistakeResource.status === "loading"
							? "Nalaganje osebnih napak…"
							: mistakeResource.status === "error"
								? "Podatki trenutno niso na voljo"
								: "Besede, slovnica in branje"}
					</span>
				</div>
			</section>
			{hasError && (
				<div className="dashboard-load-error" role="alert">
					<div>
						<strong>Del pregleda ni na voljo.</strong>
						<p>
							Rezultatov branja ali osebnih napak ni bilo mogoče
							naložiti. Podatki niso prikazani kot ničelni
							rezultati.
						</p>
					</div>
					<button className="secondary-button" onClick={retry}>
						Poskusi znova
					</button>
				</div>
			)}

			<section
				className="dashboard-modules-section"
				aria-labelledby="dashboard-modules-title"
			>
				<header>
					<div>
						<p className="eyebrow">TVOJE TEME B1–B2</p>
						<h2 id="dashboard-modules-title">
							Izberi temo, ki ti nekaj pomeni.
						</h2>
					</div>
					<Link className="dashboard-text-link" to="/lekcije">
						Vsi moduli
					</Link>
				</header>
				<div className="dashboard-modules">
					{lessons.map((lesson) => (
						<Link
							key={lesson.id}
							to={`/lekcija/${lesson.id}`}
							className="dashboard-module"
						>
							<span className="dashboard-module__cefr">
								{lesson.cefr ?? "B1–B2"}
							</span>
							<h3 lang="en">{lesson.title}</h3>
							<p>{lesson.titleSl}</p>
							<span className="dashboard-module__meta">
								{lesson.content.wordIds.length} izrazov ·{" "}
								{lesson.content.grammar.length} slovničnih nalog
							</span>
							<span className="dashboard-module__status">
								{user?.lessonProgress[lesson.id]?.stars
									? "Zaključeno · ponovi znanje"
									: "Modul je odprt"}
							</span>
						</Link>
					))}
				</div>
			</section>
			<div className="dashboard-section-heading">
				<div>
					<p className="eyebrow">IZBERI SVOJ NASLEDNJI KORAK</p>
					<h2>Znanje, ki ga gradiš sam.</h2>
				</div>
				<Link className="dashboard-text-link" to="/napredek">
					Podroben pregled napredka
				</Link>
			</div>
			<section className="dashboard-paths" aria-label="Področja učenja">
				<article className="dashboard-path">
					<span className="dashboard-path__icon">
						<StudyIcon name="book" />
					</span>
					<p className="eyebrow">BESEDIŠČE IN SLOVNICA</p>
					<h3>Uporabi jezik v kontekstu.</h3>
					<p>
						Štirje odprti moduli s sodobnim besediščem, angleškimi
						razlagami, primeri rabe in slovnico za B1–B2.
					</p>
					<div className="dashboard-path__meta">
						{lessons.length} modulov · 4 vrste vaj
					</div>
					<Link className="secondary-button" to="/lekcije">
						Preglej module
					</Link>
				</article>
				<article className="dashboard-path dashboard-path--reading">
					<span className="dashboard-path__icon">
						<StudyIcon name="reading" />
					</span>
					<p className="eyebrow">BRALNO RAZUMEVANJE</p>
					<h3>Razumi širšo sliko.</h3>
					<p>
						Tehnologija, potovanja, matura in prihodnost. Preberi
						besedilo in preveri razumevanje z razlago odgovorov.
					</p>
					<div className="dashboard-path__meta">
						{readings.length} besedil · B1–B2
					</div>
					<Link className="secondary-button" to="/branje">
						Odpri bralnico
					</Link>
				</article>
				<article className="dashboard-path">
					<span className="dashboard-path__icon">
						<StudyIcon name="review" />
					</span>
					<p className="eyebrow">OSEBNO PONAVLJANJE</p>
					<h3>Spremeni napake v znanje.</h3>
					<p>
						Vrni se k besedam in vprašanjem, ki so ti povzročala
						težave. Ponovi jih v svojem ritmu.
					</p>
					<div className="dashboard-path__meta">
						{mistakeResource.status === "ready"
							? `${mistakeResource.data.length} shranjenih napak`
							: mistakeResource.status === "loading"
								? "Nalaganje seznama…"
								: "Seznam trenutno ni na voljo"}
					</div>
					<Link className="secondary-button" to="/napake">
						Odpri osebne napake
					</Link>
				</article>
			</section>

			<section
				className="dashboard-reading"
				aria-labelledby="dashboard-reading-title"
			>
				<div className="dashboard-reading__art" aria-hidden="true">
					<div />
					<span />
					<StudyIcon name="reading" />
				</div>
				<div className="dashboard-reading__content">
					<p className="eyebrow">IDEJA ZA BRANJE</p>
					<h2 id="dashboard-reading-title" lang="en">
						{nextReading.title}
					</h2>
					<p>
						{nextReading.titleSl} Besedilo preberi v svojem ritmu,
						nato preveri odgovore in razlage.
					</p>
					<span>
						{nextReading.level} · {nextReading.questions.length}{" "}
						vprašanj · slovarček
					</span>
				</div>
				<Link
					className="primary-button"
					to={`/branje/${nextReading.id}`}
				>
					Odpri besedilo
				</Link>
			</section>
			<p className="dashboard-data-note">
				Pregled uporablja shranjene rezultate tvojega računa. Pravilnost
				temelji na najboljših rezultatih vaj, ne na času učenja.
			</p>
		</main>
	);
}
