import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getMistakeDetails, type MistakeDetails } from "../../game/mistakes";
import { useProgress } from "../../hooks/useProgress";
import "./Mistakes.css";

type Filter = "all" | "word" | "grammar" | "reading";

const FILTERS: { id: Filter; label: string }[] = [
	{ id: "all", label: "Vse" },
	{ id: "word", label: "Besede" },
	{ id: "grammar", label: "Slovnica" },
	{ id: "reading", label: "Branje" },
];

function formatDate(iso: string | null): string {
	if (!iso) return "";
	return new Date(iso).toLocaleDateString("sl-SI", {
		day: "numeric",
		month: "numeric",
	});
}

function renderMistake(item: MistakeDetails) {
	if (item.kind === "word") {
		return (
			<>
				<strong lang="en">{item.word.en}</strong>{" "}
				<span className="mistakes__muted">{item.word.sl}</span>
			</>
		);
	}
	const sentence =
		item.kind === "grammar"
			? item.question.sentence.replace("___", "…")
			: item.question.question;
	const answer =
		item.kind === "grammar"
			? item.question.correctAnswer
			: item.question.options[item.question.correctIndex];
	return (
		<>
			<span lang="en">{sentence}</span>{" "}
			<span className="mistakes__muted">
				pravilno: <strong lang="en">{answer}</strong>
			</span>
		</>
	);
}

// Seznam besed in vaj, pri katerih se je učenec zmotil
function MistakesPage() {
	const navigate = useNavigate();
	const { loadMistakes } = useProgress();
	const [items, setItems] = useState<MistakeDetails[] | null>(null);
	const [error, setError] = useState(false);
	const [filter, setFilter] = useState<Filter>("all");

	const [attempt, setAttempt] = useState(0);

	useEffect(() => {
		let active = true;
		loadMistakes()
			.then((mistakes) => {
				if (!active) return;
				setError(false);
				setItems(
					mistakes
						.map(getMistakeDetails)
						.filter(
							(details): details is MistakeDetails =>
								details !== null,
						),
				);
			})
			.catch(() => {
				if (active) setError(true);
			});
		return () => {
			active = false;
		};
	}, [loadMistakes, attempt]);

	if (error) {
		return (
			<main className="mistakes">
				<p className="auth-error" role="alert">
					Napak ni bilo mogoče naložiti.
				</p>
				<button
					type="button"
					className="mistakes__button"
					onClick={() => setAttempt((n) => n + 1)}
				>
					Poskusi znova
				</button>
			</main>
		);
	}

	if (items === null) {
		return (
			<main className="mistakes">
				<p role="status">Nalaganje napak…</p>
			</main>
		);
	}

	const countOf = (kind: Filter) =>
		items.filter((item) => item.kind === kind).length;
	const visible =
		filter === "all" ? items : items.filter((item) => item.kind === filter);

	return (
		<main className="mistakes">
			<header className="mistakes__header">
				<div>
					<h1 className="mistakes__title">Moje napake</h1>
					<p className="mistakes__lead">
						Besede in stavki, pri katerih je bil tvoj odgovor
						napačen. Ko jih pri ponavljanju rešiš pravilno, izginejo
						s seznama.
					</p>
				</div>
				<button
					type="button"
					className="mistakes__button mistakes__button--primary"
					disabled={items.length === 0}
					onClick={() => navigate("/napake/ponovi")}
				>
					Ponovi napake
				</button>
			</header>

			<dl className="mistakes__stats">
				<div>
					<dt>Skupaj</dt>
					<dd>{items.length}</dd>
				</div>
				<div>
					<dt>Besede</dt>
					<dd>{countOf("word")}</dd>
				</div>
				<div>
					<dt>Slovnica</dt>
					<dd>{countOf("grammar")}</dd>
				</div>
				<div>
					<dt>Branje</dt>
					<dd>{countOf("reading")}</dd>
				</div>
			</dl>

			{items.length === 0 ? (
				<p className="mistakes__empty">
					Trenutno nimaš napak. Napačni odgovori iz iger Poveži
					besede, Poslušaj, Dopolni stavek in iz bralnih nalog se bodo
					prikazali tukaj.
				</p>
			) : (
				<>
					<div
						className="mistakes__filters"
						role="group"
						aria-label="Prikaži"
					>
						{FILTERS.map((option) => (
							<button
								key={option.id}
								type="button"
								className="mistakes__filter"
								aria-pressed={filter === option.id}
								onClick={() => setFilter(option.id)}
							>
								{option.label}
							</button>
						))}
					</div>

					<table className="mistakes__table">
						<thead>
							<tr>
								<th scope="col">Napaka</th>
								<th scope="col">Vir</th>
								<th scope="col">Napačno</th>
								<th scope="col">Zadnjič</th>
							</tr>
						</thead>
						<tbody>
							{visible.map((item) => (
								<tr key={item.mistake.id}>
									<td>{renderMistake(item)}</td>
									<td>{item.sourceTitleSl}</td>
									<td>{item.mistake.count}×</td>
									<td>
										{formatDate(item.mistake.lastWrongAt)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</>
			)}
		</main>
	);
}

export default MistakesPage;
