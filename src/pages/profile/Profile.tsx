import { useState } from "react";
import { Link } from "react-router";
import { getAuthErrorMessage, logOut } from "../../auth/auth";
import { lessons } from "../../data/lessons";
import { getAvatar } from "../../data/avatars";
import { isLessonCompleted, type User } from "../../models/user";
import "./Profile.css";

interface ProfileProps {
	user: User;
	onEdit?: () => void;
}
function Profile({ user, onEdit }: ProfileProps) {
	const [logoutError, setLogoutError] = useState("");
	const [signingOut, setSigningOut] = useState(false);
	async function handleLogOut() {
		if (signingOut) return;
		setSigningOut(true);
		setLogoutError("");
		try {
			await logOut();
		} catch (error) {
			setLogoutError(getAuthErrorMessage(error));
			setSigningOut(false);
		}
	}
	const completed = lessons.filter((lesson) =>
		isLessonCompleted(user.lessonProgress[lesson.id]),
	).length;
	const stars = lessons.reduce(
		(sum, lesson) => sum + (user.lessonProgress[lesson.id]?.stars ?? 0),
		0,
	);
	const percent =
		lessons.length === 0
			? 0
			: Math.round((completed / lessons.length) * 100);
	const avatar = getAvatar(user.avatar);
	const initials = (
		user.displayName ||
		`${user.firstName} ${user.lastName}` ||
		"U"
	)
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part.charAt(0))
		.join("")
		.toUpperCase();
	return (
		<main className="profile">
			<header className="profile__heading">
				<p className="profile__eyebrow">MOJ RAČUN</p>
				<h1>Moj profil</h1>
				<p>Osebni podatki in pregled opravljenega dela.</p>
			</header>
			<section className="profile__identity" aria-label="Podatki računa">
				<span className="profile__initials" aria-hidden="true">
					{initials}
				</span>
				<div>
					<h2 className="profile__name">{user.displayName}</h2>
					<p>{user.email}</p>
				</div>
				{onEdit && (
					<button
						className="profile__edit"
						data-ui-sound
						onClick={onEdit}
						disabled={signingOut}
					>
						Uredi profil
					</button>
				)}
			</section>
			<section className="profile__stats" aria-label="Učni napredek">
				<div className="profile__stat">
					<span className="profile__label">
						Zaključeni moduli B1–B2
					</span>
					<strong className="profile__value">
						{completed}
						<small> / {lessons.length}</small>
					</strong>
					<span className="profile__stat-note">
						Vse štiri vaje v enoti
					</span>
				</div>
				<div className="profile__stat">
					<span className="profile__label">
						Zvezdice modulov B1–B2
					</span>
					<strong className="profile__value">
						{stars}
						<small> / {lessons.length * 3}</small>
					</strong>
					<span className="profile__stat-note">
						Najboljši doseženi rezultati
					</span>
				</div>
				<div className="profile__stat">
					<span className="profile__label">Školjke</span>
					<strong className="profile__value">{user.shells}</strong>
					<span className="profile__stat-note">
						Na voljo za prilagoditve
					</span>
				</div>
			</section>
			<section
				className="profile__completion"
				aria-label="Zaključene učne enote"
			>
				<div className="profile__completion-label">
					<h2>Napredek v modulih B1–B2</h2>
					<strong>{percent}%</strong>
				</div>
				<div
					className="profile__progress"
					role="progressbar"
					aria-label="Delež opravljenih učnih enot"
					aria-valuemin={0}
					aria-valuemax={lessons.length}
					aria-valuenow={completed}
				>
					<div
						className="profile__bar"
						style={{ width: `${percent}%` }}
					/>
				</div>
				<p>
					{completed} od {lessons.length} modulov B1–B2 je
					zaključenih.
				</p>
				<Link to="/lekcije">Odpri učni načrt</Link>
			</section>
			<div className="profile__details-grid">
				<section className="profile__info">
					<h2 className="profile__info-title">Osebni podatki</h2>
					<dl>
						<dt>Ime in priimek</dt>
						<dd>
							{user.firstName} {user.lastName}
						</dd>
						<dt>Uporabniško ime</dt>
						<dd>{user.displayName}</dd>
						<dt>E-pošta</dt>
						<dd>{user.email}</dd>
					</dl>
				</section>
				<section className="profile__customization">
					<h2>Prilagoditev profila</h2>
					<p>
						Izbirni avatar, okvir in tema ostanejo povezani s tvojim
						računom.
					</p>
					<div className="profile__avatar-preview">
						<span
							className={`profile__avatar-frame frame--${user.activeFrame}`}
						>
							<img
								className="profile__avatar"
								src={avatar.image}
								alt="Izbrani avatar"
							/>
						</span>
						<span>Trenutni avatar in okvir</span>
					</div>
					<Link
						data-ui-sound
						className="profile__shop-link"
						to="/nagrade?tab=trgovina"
					>
						Uredi prilagoditve
					</Link>
				</section>
			</div>
			<footer className="profile__session">
				<div>
					<h2>Prijavljena seja</h2>
					<p>Po uporabi skupnega računalnika se odjavi iz računa.</p>
				</div>
				<button
					data-ui-sound
					className="profile__logout"
					onClick={handleLogOut}
					disabled={signingOut}
				>
					{signingOut ? "Odjavljanje…" : "Odjavi se"}
				</button>
			</footer>
			{logoutError && (
				<p className="auth-error" role="alert">
					{logoutError}
				</p>
			)}
		</main>
	);
}
export default Profile;
