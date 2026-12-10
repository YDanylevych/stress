import { useEffect, useState } from "react";
import { Link } from "react-router";
import { readings } from "../../data/readings";
import { useProgress } from "../../hooks/useProgress";
import type { ReadingResult } from "../../models/reading";
import "./Reading.css";

function ReadingsPage() {
	const { loadReadingResults } = useProgress();
	const [results, setResults] = useState<Record<string, ReadingResult>>({});
	const [status, setStatus] = useState<"loading" | "ready" | "error">(
		"loading",
	);
	const [attempt, setAttempt] = useState(0);
	const [level, setLevel] = useState("all");

	useEffect(() => {
		let active = true;
		loadReadingResults()
			.then((loaded) => {
				if (!active) return;
				setResults(loaded);
				setStatus("ready");
			})
			.catch(() => {
				if (active) setStatus("error");
			});
		return () => {
			active = false;
		};
	}, [loadReadingResults, attempt]);

	const completed = readings.filter((reading) => results[reading.id]).length;
	const visible = readings.filter(
		(reading) => level === "all" || reading.level === level,
	);

	return (
		<main className="reading reading--library">
			<header className="reading__library-head">
				<div>
					<p className="reading__eyebrow">BRALNI STUDIO</p>
					<h1 className="reading__title">Beremo svet okoli sebe.</h1>
					<p className="reading__lead">
						Tehnologija, potovanja in naslednji koraki. Preberi
						besedilo v angleščini, poveži informacije in preveri
						svoje razumevanje.
					</p>
				</div>
				<div className="reading__library-stat">
					<strong>
						{status === "ready" ? completed : "—"}
						<span> / {readings.length}</span>
					</strong>
					<span>opravljenih bralnih nalog</span>
				</div>
			</header>

			{status === "loading" && (
				<p className="reading__notice" role="status">
					Nalaganje tvojih najboljših rezultatov … Besedila lahko
					medtem že odpreš.
				</p>
			)}
			{status === "error" && (
				<div
					className="reading__notice reading__notice--error"
					role="alert"
				>
					<p>
						Rezultatov trenutno ni mogoče naložiti. To ne pomeni, da
						še nisi opravil nalog.
					</p>
					<button
						className="reading__button"
						onClick={() => {
							setStatus("loading");
							setAttempt((n) => n + 1);
						}}
					>
						Poskusi znova
					</button>
				</div>
			)}

			<div className="reading__catalogue-toolbar">
				<h2>Izberi besedilo</h2>
				<div
					className="reading__filters"
					role="group"
					aria-label="Filtriraj besedila po ravni"
				>
					{[
						{ value: "all", label: "Vsa besedila" },
						{ value: "B1", label: "B1" },
						{ value: "B2", label: "B2" },
					].map((filter) => (
						<button
							key={filter.value}
							className="reading__filter"
							aria-pressed={level === filter.value}
							aria-controls="reading-catalogue"
							onClick={() => setLevel(filter.value)}
						>
							{filter.label}
						</button>
					))}
				</div>
			</div>
			<ul className="reading__list" id="reading-catalogue">
				{visible.map((reading) => {
					const result = results[reading.id];
					const minutes = Math.max(
						5,
						Math.ceil(
							reading.paragraphs.join(" ").split(/\s+/).length /
								170,
						) + reading.questions.length,
					);
					return (
						<li key={reading.id} className="reading-card">
							<div className="reading-card__badges">
								<span className="reading-card__level">
									{reading.level}
								</span>
								<span className="reading-card__topic" lang="en">
									{reading.topic}
								</span>
							</div>
							<h2 className="reading-card__title" lang="en">
								{reading.title}
							</h2>
							<p className="reading-card__subtitle">
								{reading.titleSl}
							</p>
							<p className="reading-card__meta">
								Približno {minutes} min{" "}
								<span aria-hidden="true">·</span>{" "}
								{reading.questions.length} vprašanj
							</p>
							<div className="reading-card__result">
								{status === "ready" ? (
									result ? (
										<>
											<span>Najboljši rezultat</span>
											<strong>
												{result.correct} /{" "}
												{result.total}
											</strong>
										</>
									) : (
										<span>
											Še brez shranjenega rezultata
										</span>
									)
								) : (
									<span>
										{status === "loading"
											? "Rezultat se nalaga …"
											: "Rezultat ni na voljo"}
									</span>
								)}
							</div>
							<Link
								className="reading__button reading__button--primary"
								to={`/branje/${reading.id}`}
							>
								{result ? "Preberi znova" : "Odpri besedilo"}
							</Link>
						</li>
					);
				})}
			</ul>
			<aside className="reading__learning-note">
				<div>
					<h2>Iz napak nastane naslednji korak.</h2>
					<p>
						Napačne odgovore lahko ponovno rešiš v osebnem pregledu
						napak. Razlage ti pomagajo poiskati oporo v besedilu.
					</p>
				</div>
				<Link className="reading__button" to="/napake">
					Odpri moje napake
				</Link>
			</aside>
			<p className="reading__level-note">
				Oznaki B1 in B2 sta orientaciji za izbor učne vsebine. Rezultat
				vaje ni potrdilo o jezikovni ravni.
			</p>
		</main>
	);
}

export default ReadingsPage;
