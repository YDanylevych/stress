import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import type { User as AuthUser } from "firebase/auth";
import { ensureUserProfile, updateUser } from "../../auth/auth";
import { AVATARS, isAvatarUnlocked } from "../../data/avatars";
import { getTotalStars, type UserProfile } from "../../models/user";
import { useProgress } from "../../hooks/useProgress";
import "./EditProfile.css";

const AVATAR_NAMES: Record<string, string> = {
	owl: "Sova",
	dog: "Pes",
	cat: "Mačka",
	fox: "Lisica",
	panda: "Panda",
	frog: "Žaba",
	lion: "Lev",
	rabbit: "Zajec",
	chick: "Piščanec",
	koala: "Koala",
	otter: "Vidra",
	bat: "Netopir",
	parrot: "Papiga",
	jellyfish: "Meduza",
	peacock: "Pav",
	orca: "Orka",
	trex: "Tiranozaver",
	dragon: "Zmaj",
	unicorn: "Samorog",
};
function EditProfile({ user }: { user: AuthUser }) {
	const navigate = useNavigate();
	const { user: progressUser, refresh } = useProgress();
	const totalStars = progressUser ? getTotalStars(progressUser) : 0;
	const [profile, setProfile] = useState<UserProfile | null>(null);
	const [loadError, setLoadError] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
	useEffect(() => {
		let active = true;
		ensureUserProfile(user).then(
			(loaded) => {
				if (active) setProfile(loaded);
			},
			() => {
				if (active) setLoadError(true);
			},
		);
		return () => {
			active = false;
		};
	}, [user]);
	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (saving) return;
		const data = new FormData(event.currentTarget);
		const newProfile: UserProfile = {
			firstName: String(data.get("firstName") ?? "").trim(),
			lastName: String(data.get("lastName") ?? "").trim(),
			displayName: String(data.get("displayName") ?? "").trim(),
			avatar: String(data.get("avatar") ?? ""),
		};
		if (
			!newProfile.firstName ||
			!newProfile.lastName ||
			!newProfile.displayName
		) {
			setError("Izpolni ime, priimek in uporabniško ime.");
			return;
		}
		setError("");
		setSaving(true);
		try {
			await updateUser(user, newProfile);
			await refresh();
			navigate("/profil");
		} catch (saveError) {
			setError(
				saveError instanceof Error &&
					saveError.message === "avatar-locked"
					? "Ta avatar je še zaklenjen."
					: "Shranjevanje ni uspelo. Poskusi znova.",
			);
			setSaving(false);
		}
	}
	if (!profile)
		return (
			<main className="edit-profile">
				{loadError ? (
					<p className="auth-error" role="alert">
						Profila ni bilo mogoče naložiti. Osveži stran in poskusi
						znova.
					</p>
				) : (
					<p role="status">Nalaganje profila…</p>
				)}
				<Link className="edit-profile__back" to="/profil">
					← Nazaj na profil
				</Link>
			</main>
		);
	const avatars = AVATARS.filter(
		(avatar) =>
			isAvatarUnlocked(avatar, totalStars) ||
			avatar.id === profile.avatar,
	);
	const selected = selectedAvatar ?? profile.avatar;
	const hasLocked = AVATARS.some(
		(avatar) => !isAvatarUnlocked(avatar, totalStars),
	);
	return (
		<main className="edit-profile">
			<Link className="edit-profile__back" to="/profil">
				← Nazaj na profil
			</Link>
			<p className="edit-profile__eyebrow">NASTAVITVE RAČUNA</p>
			<h1>Uredi profil</h1>
			<p className="edit-profile__description">
				Posodobi osebne podatke in uporabniško ime.
			</p>
			<form onSubmit={handleSubmit}>
				<fieldset disabled={saving} className="edit-profile__fields">
					<div className="edit-profile__row">
						<label className="edit-profile__field">
							Ime
							<input
								name="firstName"
								autoComplete="given-name"
								defaultValue={profile.firstName}
								required
								maxLength={40}
							/>
						</label>
						<label className="edit-profile__field">
							Priimek
							<input
								name="lastName"
								autoComplete="family-name"
								defaultValue={profile.lastName}
								required
								maxLength={40}
							/>
						</label>
					</div>
					<label className="edit-profile__field">
						Uporabniško ime
						<input
							name="displayName"
							autoComplete="nickname"
							defaultValue={profile.displayName}
							required
							maxLength={40}
						/>
					</label>
					<div className="edit-profile__email">
						<span>E-pošta za prijavo</span>
						<strong>{user.email}</strong>
						<p>E-poštnega naslova tukaj ni mogoče spremeniti.</p>
					</div>
					<details className="edit-profile__optional">
						<summary>Izbirni avatar</summary>
						<p>
							V učnem okolju so prikazane tvoje začetnice. Avatar
							in kupljene prilagoditve ostanejo na voljo v tvojem
							računu.
						</p>
						<fieldset className="edit-profile__avatars">
							<legend>Izberi med odklenjenimi avatarji</legend>
							{avatars.map((avatar) => (
								<label
									key={avatar.id}
									className="edit-profile__avatar"
								>
									<input
										data-ui-sound
										type="radio"
										name="avatar"
										value={avatar.id}
										checked={avatar.id === selected}
										onChange={() =>
											setSelectedAvatar(avatar.id)
										}
									/>
									<img src={avatar.image} alt="" />
									<span>
										{AVATAR_NAMES[avatar.id] ?? avatar.name}
									</span>
								</label>
							))}
						</fieldset>
						{hasLocked && (
							<button
								type="button"
								className="edit-profile__more"
								onClick={() => navigate("/nagrade")}
							>
								Poglej preostale avatarje
							</button>
						)}
					</details>
					{error && (
						<p className="auth-error" role="alert">
							{error}
						</p>
					)}
					<div className="edit-profile__actions">
						<button
							data-ui-sound
							type="button"
							className="edit-profile__cancel"
							onClick={() => navigate("/profil")}
						>
							Prekliči
						</button>
						<button
							data-ui-sound
							type="submit"
							className="edit-profile__save"
						>
							{saving ? "Shranjevanje…" : "Shrani spremembe"}
						</button>
					</div>
				</fieldset>
			</form>
		</main>
	);
}
export default EditProfile;
