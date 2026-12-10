import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getMistakeDetails, type MistakeDetails } from "../../game/mistakes";
import { useProgress } from "../../hooks/useProgress";
import "./Mistakes.css";

type Filter = "all" | "word" | "grammar" | "reading";
const FILTERS: { id: Filter; label: string }[] = [
	{ id: "all", label: "Vse napake" },
	{ id: "word", label: "Besedišče" },
	{ id: "grammar", label: "Slovnica" },
	{ id: "reading", label: "Branje" },
];

function formatDate(iso: string | null): string {
	if (!iso) return "Datum še ni na voljo";
	return new Date(iso).toLocaleDateString("sl-SI", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
}

function MistakeContent({ item }: { item: MistakeDetails }) {
	if (item.kind === "word")
		return (
			<>
				<strong lang="en">{item.word.en}</strong>
				<span className="mistakes__meaning">{item.word.sl}</span>
			</>
		);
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
			<span lang="en">{sentence}</span>
			<span className="mistakes__meaning">
				Pravilni odgovor: <strong lang="en">{answer}</strong>
			</span>
		</>
	);
}

export default function MistakesPage() {
	const { loadMistakes } = useProgress();
	const [items, setItems] = useState<MistakeDetails[] | null>(null);
	const [status, setStatus] = useState<"loading" | "ready" | "error">(
		"loading",
	);
	const [filter, setFilter] = useState<Filter>("all");
	const [attempt, setAttempt] = useState(0);
	useEffect(() => {
		let active = true;
		loadMistakes()
			.then((mistakes) => {
				if (!active) return;
				setItems(
					mistakes
						.map(getMistakeDetails)
						.filter(
							(details): details is MistakeDetails =>
								details !== null,
						),
				);
				setStatus("ready");
			})
			.catch(() => {
				if (active) setStatus("error");
			});
		return () => {
			active = false;
		};
	}, [loadMistakes, attempt]);
	const countOf = (kind: Filter) =>
		items?.filter((item) => item.kind === kind).length ?? 0;
	const visible =
		items?.filter((item) => filter === "all" || item.kind === filter) ?? [];
	return (
		<main className="mistakes">
			<header className="mistakes__header">
				<div>
					<p className="mistakes__eyebrow">OSEBNO PONAVLJANJE</p>
					<h1 className="mistakes__title">
						Napake pokažejo, kaj je naslednje.
					</h1>
					<p className="mistakes__lead">
						Tvoje besede, slovnica in vprašanja iz branja, ki
						potrebujejo še en poskus. Ko nalogo pri ponavljanju
						rešiš pravilno, se odstrani s seznama.
					</p>
				</div>
				{status === "ready" && items && items.length > 0 && (
					<Link
						className="mistakes__button mistakes__button--primary"
						to="/napake/ponovi"
					>
						Začni ponavljanje
					</Link>
				)}
			</header>
			{status === "loading" ? (
				<div className="mistakes__state" role="status">
					<h2>Nalaganje osebnega pregleda …</h2>
					<p>Preverjamo tvoje shranjene napake.</p>
				</div>
			) : status === "error" ? (
				<div
					className="mistakes__state mistakes__state--error"
					role="alert"
				>
					<h2>Napak trenutno ni mogoče naložiti.</h2>
					<p>
						Preveri povezavo in poskusi znova. Tvoji shranjeni
						podatki niso izbrisani.
					</p>
					<button
						className="mistakes__button"
						onClick={() => {
							setStatus("loading");
							setAttempt((n) => n + 1);
						}}
					>
						Poskusi znova
					</button>
				</div>
			) : (
				<>
					<dl className="mistakes__stats">
						<div>
							<dt>Za ponavljanje</dt>
							<dd>{items?.length ?? 0}</dd>
						</div>
						<div>
							<dt>Besedišče</dt>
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
					{items?.length === 0 ? (
						<section className="mistakes__state">
							<p className="mistakes__eyebrow">
								PREGLED JE PRAZEN
							</p>
							<h2>Prostor za naslednji korak.</h2>
							<p>
								Tu se shranijo napake iz povezovanja besed,
								poslušanja, slovnice in bralnih nalog. Izberi
								temo, vadi in se nato vrni k vprašanjem, ki so
								ti povzročala težave.
							</p>
							<div className="mistakes__empty-actions">
								<Link
									className="mistakes__button mistakes__button--primary"
									to="/lekcije"
								>
									Odpri lekcije
								</Link>
								<Link className="mistakes__button" to="/branje">
									Izberi besedilo
								</Link>
							</div>
						</section>
					) : (
						<>
							<div className="mistakes__toolbar">
								<h2>Tvoj seznam</h2>
								<div
									className="mistakes__filters"
									role="group"
									aria-label="Filtriraj napake po vrsti"
								>
									{FILTERS.map((option) => (
										<button
											key={option.id}
											className="mistakes__filter"
											aria-pressed={filter === option.id}
											aria-controls="mistake-list"
											onClick={() => setFilter(option.id)}
										>
											{option.label}
										</button>
									))}
								</div>
							</div>
							<p className="mistakes__count" role="status">
								Prikazanih: {visible.length} od{" "}
								{items?.length ?? 0}
							</p>
							{visible.length === 0 ? (
								<div
									id="mistake-list"
									className="mistakes__state"
								>
									<h2>V tej skupini ni napak.</h2>
									<button
										className="mistakes__button"
										onClick={() => setFilter("all")}
									>
										Prikaži vse napake
									</button>
								</div>
							) : (
								<div
									className="mistakes__table-wrap"
									role="region"
									aria-label="Tabela napak; na ozkem zaslonu se pomakni vodoravno"
									tabIndex={0}
								>
									<table
										className="mistakes__table"
										id="mistake-list"
									>
										<caption className="mistakes__sr-only">
											Seznam shranjenih napak z virom,
											številom napak in datumom
										</caption>
										<thead>
											<tr>
												<th scope="col">
													Naloga in odgovor
												</th>
												<th scope="col">Vir</th>
												<th scope="col">
													Ponavljanja napake
												</th>
												<th scope="col">
													Zadnja napaka
												</th>
											</tr>
										</thead>
										<tbody>
											{visible.map((item) => (
												<tr key={item.mistake.id}>
													<td>
														<span
															className={`mistakes__kind mistakes__kind--${item.kind}`}
														>
															{item.kind ===
															"word"
																? "BESEDIŠČE"
																: item.kind ===
																	  "grammar"
																	? "SLOVNICA"
																	: "BRANJE"}
														</span>
														<MistakeContent
															item={item}
														/>
													</td>
													<td>
														{item.sourceTitleSl}
													</td>
													<td>
														{item.mistake.count}×
													</td>
													<td>
														<time
															dateTime={
																item.mistake
																	.lastWrongAt ??
																undefined
															}
														>
															{formatDate(
																item.mistake
																	.lastWrongAt,
															)}
														</time>
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							)}
							<p className="mistakes__note">
								En krog vključuje največ 10 nalog. Napačno
								rešene naloge ostanejo na seznamu; število napak
								ni ocena znanja.
							</p>
						</>
					)}
				</>
			)}
		</main>
	);
}
