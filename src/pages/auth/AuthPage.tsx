import { useState, type SubmitEvent } from "react";
import { getAuthErrorMessage } from "../../auth/auth";
import stressSigil from "../../assets/stress-sigil.svg";
import { AVATARS } from "../../data/avatars";

const DEFAULT_AVATAR = AVATARS.find((avatar) => avatar.requiredStars === 0)!.id;

export interface AuthFormValues {
	mode: "login" | "register";
	firstName: string;
	lastName: string;
	displayName: string;
	avatar: string;
	email: string;
	password: string;
}

interface AuthPageProps {
	submitting: boolean;
	onSubmit: (values: AuthFormValues) => Promise<void>;
}

export default function AuthPage({ submitting, onSubmit }: AuthPageProps) {
	const [mode, setMode] = useState<AuthFormValues["mode"]>("login");
	const [error, setError] = useState("");
	const isRegistration = mode === "register";

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (submitting) return;

		const data = new FormData(event.currentTarget);
		const firstName = String(data.get("firstName") ?? "").trim();
		const lastName = String(data.get("lastName") ?? "").trim();
		const displayName = String(data.get("displayName") ?? "").trim();
		const avatar = String(data.get("avatar") ?? "");
		if (isRegistration && (!firstName || !lastName || !displayName)) {
			setError("Izpolni ime, priimek in uporabniško ime.");
			return;
		}

		setError("");
		try {
			await onSubmit({
				mode,
				firstName,
				lastName,
				displayName,
				avatar,
				email: String(data.get("email") ?? ""),
				password: String(data.get("password") ?? ""),
			});
		} catch (error) {
			setError(getAuthErrorMessage(error));
		}
	}

	function switchMode() {
		setMode(isRegistration ? "login" : "register");
		setError("");
	}

	return (
		<div className="auth-experience">
			<section className="auth-intro" aria-label="Stress za srednješolce">
				<p className="auth-wordmark">
					<span aria-hidden="true">
						<img src={stressSigil} alt="" width={40} height={40} />
					</span>{" "}
					stress
				</p>
				<p className="eyebrow">ANGLEŠČINA ZA SREDNJO ŠOLO</p>
				<h1>
					Tvoj tempo.
					<br />
					Tvoja angleščina.
				</h1>
				<p>
					Utrdi besedišče, preberi nekaj novega in se vrni k
					vprašanjem, ki potrebujejo še malo vaje.
				</p>
				<ul className="auth-features">
					<li>Vaje iz besedišča in slovnice</li>
					<li>Branje na ravneh B1 in B2</li>
					<li>Osebni pregled napak in napredka</li>
				</ul>
			</section>
			<section className="auth-card" aria-labelledby="auth-title">
				<h2 id="auth-title">
					{isRegistration ? "Ustvari račun" : "Dobrodošli nazaj"}
				</h2>
				<p className="auth-description">
					{isRegistration
						? "Ustvari račun in spremljaj svoj napredek."
						: "Prijavi se in nadaljuj z učenjem."}
				</p>

				<form key={mode} onSubmit={handleSubmit} aria-busy={submitting}>
					<fieldset disabled={submitting} className="auth-fields">
						{isRegistration && (
							<>
								<label className="auth-field">
									Ime
									<input
										name="firstName"
										autoComplete="given-name"
										required
										maxLength={40}
									/>
								</label>
								<label className="auth-field">
									Priimek
									<input
										name="lastName"
										autoComplete="family-name"
										required
										maxLength={40}
									/>
								</label>
								<label className="auth-field">
									Uporabniško ime
									<input
										name="displayName"
										autoComplete="nickname"
										required
										maxLength={40}
									/>
								</label>
								<input
									type="hidden"
									name="avatar"
									value={DEFAULT_AVATAR}
								/>
							</>
						)}
						<label className="auth-field">
							E-pošta
							<input
								name="email"
								type="email"
								autoComplete="email"
								required
							/>
						</label>
						<label className="auth-field">
							Geslo
							<input
								name="password"
								type="password"
								autoComplete={
									isRegistration
										? "new-password"
										: "current-password"
								}
								minLength={isRegistration ? 6 : undefined}
								aria-describedby={
									isRegistration ? "password-hint" : undefined
								}
								required
							/>
						</label>
						{isRegistration && (
							<p id="password-hint" className="auth-hint">
								Uporabi vsaj 6 znakov.
							</p>
						)}
						{error && (
							<p className="auth-error" role="alert">
								{error}
							</p>
						)}
						<button
							data-ui-sound
							className="auth-button"
							type="submit"
						>
							{submitting
								? "Počakaj…"
								: isRegistration
									? "Ustvari račun"
									: "Prijavi se"}
						</button>
					</fieldset>
				</form>

				<p className="auth-switch">
					{isRegistration ? "Že imaš račun?" : "Še nimaš računa?"}{" "}
					<button
						data-ui-sound
						className="auth-link"
						type="button"
						onClick={switchMode}
						disabled={submitting}
					>
						{isRegistration ? "Prijavi se" : "Registriraj se"}
					</button>
				</p>
			</section>
		</div>
	);
}
