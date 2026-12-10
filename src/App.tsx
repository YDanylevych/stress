import { lazy, Suspense, useEffect, useState } from "react";
import type { User as AuthUser } from "firebase/auth";
import {
	Navigate,
	Outlet,
	Route,
	Routes,
	useNavigate,
	useParams,
} from "react-router";
import { getAuthErrorMessage, logIn, logOut, register } from "./auth/auth";
import { useAuth } from "./hooks/useAuth";
import { useScrollToTop } from "./hooks/useScrollToTop";
import { useUiAudio } from "./hooks/useUiAudio";
import LessonAccess from "./components/lesson/LessonAccess";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import AuthPage, { type AuthFormValues } from "./pages/auth/AuthPage";
import "./pages/auth/AuthPage.css";
import Roadmap from "./pages/home/Roadmap";
import { lessons, legacyLessons, lessonsById } from "./data";
import { DEFAULT_THEME, getShopItem } from "./data/shop";
import { ProgressProvider } from "./progress/ProgressProvider";
import { useProgress } from "./hooks/useProgress";

// Strani se naložijo šele, ko jih uporabnik odpre, zato je prvi prenos manjši
const FillGame = lazy(() => import("./pages/games/FillGame"));
const ListeningGame = lazy(() => import("./pages/games/ListeningGame"));
const MatchGame = lazy(() => import("./pages/games/MatchGame"));
const LessonPage = lazy(() => import("./pages/lesson/LessonPage"));
const EditProfile = lazy(() => import("./pages/profile/EditProfile"));
const Profile = lazy(() => import("./pages/profile/Profile"));
const Rewards = lazy(() => import("./pages/rewards/Rewards"));
const MistakesPage = lazy(() => import("./pages/mistakes/MistakesPage"));
const MistakeReview = lazy(() => import("./pages/mistakes/MistakeReview"));
const ReadingsPage = lazy(() => import("./pages/reading/ReadingsPage"));
const ReadingPage = lazy(() => import("./pages/reading/ReadingPage"));
const MemoryGame = lazy(() => import("./pages/games/MemoryGame"));
const Dashboard = lazy(() => import("./pages/home/Dashboard"));
const StudentProgress = lazy(() => import("./pages/progress/StudentProgress"));
const FinalTestPage = lazy(() => import("./pages/test/FinalTestPage"));

function App() {
	useUiAudio();
	useScrollToTop();
	const { user, loading, error } = useAuth();
	const [submitting, setSubmitting] = useState(false);
	const navigate = useNavigate();

	async function handleAuthenticate(values: AuthFormValues) {
		setSubmitting(true);
		try {
			if (values.mode === "register") {
				const { firstName, lastName, displayName, avatar } = values;
				await register(
					{ firstName, lastName, displayName, avatar },
					values.email,
					values.password,
				);
			} else {
				await logIn(values.email, values.password);
			}
			navigate("/", { replace: true });
		} finally {
			setSubmitting(false);
		}
	}

	if (loading || error || !user || submitting) {
		return (
			<main className="auth-layout">
				{loading ? (
					<p role="status">Nalaganje…</p>
				) : error ? (
					<p className="auth-error" role="alert">
						{error}
					</p>
				) : (
					<AuthPage
						submitting={submitting}
						onSubmit={handleAuthenticate}
					/>
				)}
			</main>
		);
	}

	return (
		<ProgressProvider user={user}>
			<AuthenticatedRoutes authUser={user} />
		</ProgressProvider>
	);
}

function AuthenticatedRoutes({ authUser }: { authUser: AuthUser }) {
	const navigate = useNavigate();
	const { user } = useProgress();
	return (
		<Routes>
			<Route element={<AppLayout />}>
				<Route path="/" element={<Dashboard />} />
				<Route path="/napredek" element={<StudentProgress />} />
				<Route
					path="/lekcije/osnove"
					element={
						<Roadmap
							foundation
							lessons={legacyLessons}
							progress={user?.lessonProgress ?? {}}
							onSelectLesson={(id) => navigate(`/lekcija/${id}`)}
						/>
					}
				/>
				<Route
					path="/lekcije"
					element={
						<Roadmap
							lessons={lessons}
							progress={user?.lessonProgress ?? {}}
							displayName={user?.displayName}
							onSelectLesson={(id) => navigate(`/lekcija/${id}`)}
						/>
					}
				/>
				<Route path="/nagrade" element={<Rewards />} />
				<Route path="/branje" element={<ReadingsPage />} />
				<Route path="/branje/:readingId" element={<ReadingPage />} />
				<Route path="/preizkus" element={<FinalTestPage />} />
				<Route path="/napake" element={<MistakesPage />} />
				<Route path="/napake/ponovi" element={<MistakeReview />} />
				<Route
					path="/profil"
					element={
						user && (
							<Profile
								key={user.id}
								user={user}
								onEdit={() => navigate("/profil/uredi")}
							/>
						)
					}
				/>
				<Route
					path="/profil/uredi"
					element={<EditProfile key={authUser.uid} user={authUser} />}
				/>
				<Route path="/lekcija/:lessonId" element={<LessonAccess />}>
					<Route index element={<LessonRoute />} />
					<Route path="igra/:gameId" element={<GameRoute />} />
				</Route>
			</Route>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}

// Strani z navigacijo na vrhu
function AppLayout() {
	const { user, loading, error, refresh } = useProgress();
	const [logoutError, setLogoutError] = useState("");
	const activeTheme = user?.activeTheme;

	// Izbrana tema velja za celo aplikacijo, barve so v styles/themes.css
	useEffect(() => {
		const root = document.documentElement;
		// Neznan id ali id okvirja obravnavamo kot privzeto temo
		const isTheme = getShopItem(activeTheme ?? "")?.type === "theme";
		if (!activeTheme || activeTheme === DEFAULT_THEME || !isTheme) {
			root.removeAttribute("data-theme");
		} else {
			root.dataset.theme = activeTheme;
		}
		// Ob odjavi se vrne privzeta tema
		return () => root.removeAttribute("data-theme");
	}, [activeTheme]);

	async function handleLogOut() {
		try {
			await logOut();
		} catch (error) {
			setLogoutError(getAuthErrorMessage(error));
		}
	}

	return (
		<div className="app-layout">
			<a className="skip-link" href="#main-content">
				Preskoči na vsebino
			</a>
			<Navbar />

			<div
				id="main-content"
				className="app-layout__content"
				tabIndex={-1}
			>
				{!user ? (
					<main className="auth-layout">
						<section className="auth-card">
							{loading ? (
								<p role="status">Nalaganje napredka…</p>
							) : (
								<>
									<p className="auth-error" role="alert">
										Podatkov ni bilo mogoče naložiti.
									</p>
									<button
										data-ui-sound
										onClick={() => void refresh()}
									>
										Poskusi znova
									</button>
								</>
							)}
							{logoutError && <p role="alert">{logoutError}</p>}
							<button data-ui-sound onClick={handleLogOut}>
								Odjavi se
							</button>
						</section>
					</main>
				) : (
					<>
						{error && (
							<section>
								<p className="auth-error" role="alert">
									Napredka ni bilo mogoče osvežiti. Prikazani
									so zadnji naloženi podatki.
								</p>
								<button
									data-ui-sound
									onClick={() => void refresh()}
								>
									Poskusi znova
								</button>
							</section>
						)}
						{loading && <p role="status">Osveževanje napredka…</p>}
						<Suspense
							fallback={<p role="status">Nalaganje strani…</p>}
						>
							<Outlet />
						</Suspense>
					</>
				)}
			</div>

			<Footer />
		</div>
	);
}

// Lekcijo poiščemo po id-ju iz naslova, neznan id vrne na zemljevid
function LessonRoute() {
	const { lessonId } = useParams();
	const { user } = useProgress();
	const lesson = lessonId ? lessonsById.get(lessonId) : undefined;
	const course = lesson?.cefr ? lessons : legacyLessons;
	const index = course.findIndex((entry) => entry.id === lessonId);

	if (!lesson || index === -1) {
		return <Navigate to="/lekcije" replace />;
	}

	return (
		<LessonPage
			key={lessonId}
			lesson={lesson}
			number={index + 1}
			progress={user?.lessonProgress[lesson.id]}
		/>
	);
}

function GameRoute() {
	const { lessonId, gameId } = useParams();
	const lesson = lessonId ? lessonsById.get(lessonId) : undefined;

	if (!lesson) {
		return <Navigate to="/" replace />;
	}

	if (gameId === "matching") {
		return <MatchGame key={lesson.id} lesson={lesson} />;
	}

	if (gameId === "grammar") {
		return <FillGame key={lesson.id} lesson={lesson} />;
	}

	if (gameId === "listening") {
		return <ListeningGame key={lesson.id} lesson={lesson} />;
	}

	if (gameId === "memory") {
		return <MemoryGame key={lesson.id} lesson={lesson} />;
	}

	return <Navigate to={`/lekcija/${lesson.id}`} replace />;
}

export default App;
