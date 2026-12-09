import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { readings } from "../../data/readings";
import { useProgress } from "../../hooks/useProgress";
import type { ReadingResult } from "../../models/reading";
import "./Reading.css";

// Seznam besedil za bralno razumevanje z najboljšim rezultatom
function ReadingsPage() {
	const navigate = useNavigate();
	const { loadReadingResults } = useProgress();
	const [results, setResults] = useState<Record<string, ReadingResult>>({});

	useEffect(() => {
		let active = true;
		loadReadingResults()
			.then((loaded) => {
				if (active) setResults(loaded);
			})
			.catch((error: unknown) => {
				console.warn(
					"Rezultatov branja ni bilo mogoče naložiti.",
					error,
				);
			});
		return () => {
			active = false;
		};
	}, [loadReadingResults]);

	return (
		<main className="reading">
			<h1 className="reading__title">Bralno razumevanje</h1>
			<p className="reading__lead">
				Kratka besedila na teme mature. Preberi besedilo, odgovori na
				vprašanja in preveri razlago. Napačni odgovori gredo med tvoje
				napake za ponavljanje.
			</p>

			<ul className="reading__list">
				{readings.map((reading) => {
					const result = results[reading.id];
					return (
						<li key={reading.id} className="reading-card">
							<div className="reading-card__badges">
								<span className="reading-card__level">
									{reading.level}
								</span>
								<span className="reading-card__topic">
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
								{reading.questions.length} vprašanj
								{result &&
									` · najboljši rezultat ${result.correct} / ${result.total}`}
							</p>
							<button
								type="button"
								className="reading__button reading__button--primary"
								onClick={() =>
									navigate(`/branje/${reading.id}`)
								}
							>
								{result ? "Beri znova" : "Začni"}
							</button>
						</li>
					);
				})}
			</ul>
		</main>
	);
}

export default ReadingsPage;
