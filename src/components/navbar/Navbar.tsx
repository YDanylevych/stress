import { useEffect, useRef, useState, type MouseEvent } from "react";
import { NavLink, useLocation, useMatch, useNavigate } from "react-router";
import { useColorMode } from "../../hooks/useColorMode";
import { useProgress } from "../../hooks/useProgress";
import "./Navbar.css";
import stressSigil from "../../assets/stress-sigil.svg";

const LINKS = [
	{ to: "/", label: "Pregled", icon: "overview" },
	{ to: "/lekcije", label: "Lekcije", icon: "lessons" },
	{ to: "/branje", label: "Branje", icon: "reading" },
	{ to: "/napake", label: "Moje napake", icon: "review" },
	{ to: "/napredek", label: "Moj napredek", icon: "progress" },
] as const;

function NavigationIcon({ name }: { name: string }) {
	const paths: Record<string, string> = {
		overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
		lessons:
			"M4 3h13a3 3 0 0 1 3 3v15H7a3 3 0 0 1-3-3V3z M4 17h16 M8 7h8 M8 11h6",
		reading:
			"M12 5v16 M12 5C8 2 4 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-2-1-6-2-10 1z",
		test: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2 M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z M9 12l2 2 4-4",
		review: "M4 7a9 9 0 1 1-1 8 M4 2v5h5 M12 7v5l3 2",
		progress: "M4 3v18h17 M8 16v-4 M13 16V8 M18 16V5",
	};
	return (
		<svg
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={paths[name] ?? paths.overview} />
		</svg>
	);
}

function Navbar() {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const { user } = useProgress();
	const { colorMode, toggleColorMode } = useColorMode();
	const lessonGameMatch = useMatch("/lekcija/:lessonId/igra/*");
	const lessonMatch = useMatch("/lekcija/:lessonId");
	const legacyLessonsMatch = useMatch("/lekcije/osnove");
	const readingDetailMatch = useMatch("/branje/:readingId");
	const reviewMatch = useMatch("/napake/ponovi");
	const editProfileMatch = useMatch("/profil/uredi");
	const inLessonGame = lessonGameMatch !== null;
	const inReview = reviewMatch !== null;
	const backTarget = lessonGameMatch?.params.lessonId
		? {
				to: `/lekcija/${lessonGameMatch.params.lessonId}`,
				label: "Nazaj na lekcijo",
			}
		: lessonMatch || legacyLessonsMatch
			? { to: "/lekcije", label: "Nazaj na lekcije" }
			: readingDetailMatch
				? { to: "/branje", label: "Nazaj na branje" }
				: reviewMatch
					? { to: "/napake", label: "Nazaj na napake" }
					: editProfileMatch
						? { to: "/profil", label: "Nazaj na profil" }
						: null;
	const [pendingPath, setPendingPath] = useState<string | null>(null);
	const dialog = useRef<HTMLDialogElement>(null);
	const previousFocus = useRef<HTMLElement | null>(null);
	const initials =
		`${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}` ||
		user?.displayName.slice(0, 2) ||
		"ST";
	const section = pathname.startsWith("/lekcija/")
		? "Lekcije"
		: pathname.startsWith("/preizkus")
			? "Preizkus B1–B2"
			: (LINKS.find((link) =>
					link.to === "/"
						? pathname === "/"
						: pathname.startsWith(link.to),
				)?.label ??
				(pathname.startsWith("/profil") ? "Moj profil" : "Nagrade"));

	useEffect(() => {
		if (pendingPath !== null) {
			previousFocus.current =
				document.activeElement as HTMLElement | null;
			dialog.current?.showModal();
		} else if (dialog.current?.open) {
			dialog.current.close();
			previousFocus.current?.focus();
		}
	}, [pendingPath]);

	function handleClick(event: MouseEvent<HTMLAnchorElement>, to: string) {
		if (
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey ||
			event.button !== 0 ||
			(!inLessonGame && !inReview)
		)
			return;
		event.preventDefault();
		setPendingPath(to);
	}

	function leaveGame() {
		if (pendingPath) navigate(pendingPath);
		setPendingPath(null);
	}

	return (
		<>
			<aside className="student-sidebar">
				<NavLink
					to="/"
					className="student-brand"
					aria-label="Stress · pregled"
					onClick={(event) => handleClick(event, "/")}
				>
					<span className="student-brand__mark" aria-hidden="true">
						<img src={stressSigil} alt="" width={42} height={42} />
					</span>
					<span>
						stress
						<span className="student-brand__subtitle">
							ENGLISH, EVERY DAY
						</span>
					</span>
				</NavLink>
				<p className="student-sidebar__label">Tvoj učni prostor</p>
				<nav className="student-nav" aria-label="Glavna navigacija">
					{LINKS.map((link) => (
						<NavLink
							key={link.to}
							to={link.to}
							end={link.to === "/"}
							className={({ isActive }) =>
								`student-nav__link${isActive || (link.to === "/lekcije" && pathname.startsWith("/lekcija/")) ? " active" : ""}`
							}
							onClick={(event) => handleClick(event, link.to)}
						>
							<NavigationIcon name={link.icon} />
							{link.label}
						</NavLink>
					))}
				</nav>
				<div className="student-sidebar__note">
					<span aria-hidden="true">EN / SL</span>
					<p>
						Manj ugibanja.
						<br />
						Več razumevanja.
					</p>
				</div>
				<NavLink
					to="/preizkus"
					className={({ isActive }) =>
						`student-sidebar__test-btn${isActive ? " active" : ""}`
					}
					onClick={(event) => handleClick(event, "/preizkus")}
				>
					<NavigationIcon name="test" />
					<span>Preizkus B1–B2</span>
				</NavLink>
				<NavLink
					to="/profil"
					className="student-account"
					onClick={(event) => handleClick(event, "/profil")}
				>
					<span className="student-initials" aria-hidden="true">
						{initials.toUpperCase()}
					</span>
					<span>
						<strong>{user?.displayName ?? "Moj profil"}</strong>
						<small>Račun in nastavitve</small>
					</span>
				</NavLink>
			</aside>
			<header className="student-topbar">
				<div className="student-topbar__left">
					{backTarget && (
						<NavLink
							to={backTarget.to}
							className="student-topbar__back"
							onClick={(event) =>
								handleClick(event, backTarget.to)
							}
						>
							<svg
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<path d="M19 12H5 M12 19l-7-7 7-7" />
							</svg>
							<span>{backTarget.label}</span>
						</NavLink>
					)}
					<p>
						Učni prostor <span aria-hidden="true">/</span>{" "}
						<strong>{section}</strong>
					</p>
				</div>
				<div className="student-topbar__actions">
					<span className="student-topbar__tag">
						Angleščina za srednjo šolo
					</span>
					<button
						type="button"
						data-ui-sound
						className="student-topbar__theme-btn"
						aria-pressed={colorMode === "dark"}
						aria-label={
							colorMode === "dark"
								? "Preklopi na svetli način"
								: "Preklopi na temni način"
						}
						onClick={toggleColorMode}
					>
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.8"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							{colorMode === "dark" ? (
								<>
									<circle cx="12" cy="12" r="4" />
									<path d="M12 2v2 M12 20v2 M4.93 4.93l1.41 1.41 M17.66 17.66l1.41 1.41 M2 12h2 M20 12h2 M6.34 17.66l-1.41 1.41 M19.07 4.93l-1.41 1.41" />
								</>
							) : (
								<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
							)}
						</svg>
						<span>
							{colorMode === "dark"
								? "Svetli način"
								: "Temni način"}
						</span>
					</button>
				</div>
				<NavLink
					to="/profil"
					className="student-topbar__profile"
					aria-label="Moj profil"
					onClick={(event) => handleClick(event, "/profil")}
				>
					<span className="student-initials" aria-hidden="true">
						{initials.toUpperCase()}
					</span>
				</NavLink>
			</header>
			<dialog
				ref={dialog}
				className="leave-dialog"
				aria-labelledby="leave-title"
				onCancel={() => setPendingPath(null)}
			>
				<h2 id="leave-title">Želiš zapustiti vajo?</h2>
				<p>
					Nedokončani poskus se ne shrani. Že shranjeni rezultati
					ostanejo.
				</p>
				<div className="leave-dialog__actions">
					<button
						className="primary-button"
						onClick={() => setPendingPath(null)}
						autoFocus
					>
						Nadaljuj vajo
					</button>
					<button className="secondary-button" onClick={leaveGame}>
						Zapusti vajo
					</button>
				</div>
			</dialog>
		</>
	);
}

export default Navbar;
