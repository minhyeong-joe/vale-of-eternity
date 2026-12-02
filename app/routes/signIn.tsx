import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Route } from "./+types/signIn";
import { useNavigate } from "react-router";

import { signUp } from "../apis/userAPI";
import { SignUp } from "../components/signUp";
import { useUser } from "../contexts/UserContext";
import { useEffect } from "react";
import { useI18n } from "../i18n";

const signInSchema = z.object({
	username: z.string().min(1, "Username is required"),
	password: z.string().min(1, "Password is required"),
});

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

type SignInFormData = z.infer<typeof signInSchema>;

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "Sign In - Vale of Eternity" },
		{ name: "description", content: "Vale of Eternity Board Game" },
	];
}

export default function AuthPage() {
	const [isSignUp, setIsSignUp] = useState(false);
	const [authError, setAuthError] = useState<string | null>(null);
	const { t } = useI18n();
	const navigate = useNavigate();
	const { login, loginWithGoogle } = useUser();

	const signInForm = useForm<SignInFormData>({
		resolver: zodResolver(signInSchema),
	});

	const onSignInSubmit = async (data: SignInFormData) => {
		try {
			await login(data.username, data.password);
			navigate("/lobby");
		} catch (err: any) {
			const errorMsg =
				err?.response?.data?.message ??
				err?.message ??
				"Sign in failed. Please try again.";
			setAuthError(errorMsg);
		}
	};

	const onSignUpSubmit = async (data: any) => {
		await signUp(data.username, data.password, data.email);
		setIsSignUp(false);
	};

	// Google SSO handler
	const handleGoogleAuth = async () => {
		try {
			// @ts-ignore
			const google = window.google;
			if (!google || !GOOGLE_CLIENT_ID) {
				alert("Google SSO not available");
				return;
			}
			// Open Google One Tap or popup
			google.accounts.id.prompt();
		} catch (err) {
			alert("Google SSO failed");
		}
	};

	// Google callback
	useEffect(() => {
		if (!GOOGLE_CLIENT_ID) return;
		// @ts-ignore
		if (!window.google) {
			const script = document.createElement("script");
			script.src = "https://accounts.google.com/gsi/client";
			script.async = true;
			script.onload = () => {
				// @ts-ignore
				window.google.accounts.id.initialize({
					client_id: GOOGLE_CLIENT_ID,
					callback: async (response: any) => {
						// Send Google token to backend
						try {
							await loginWithGoogle(response.credential);
							navigate("/lobby");
						} catch (e: any) {
							alert(e?.message || "Google sign in failed");
						}
					},
				});
			};
			document.body.appendChild(script);
		}
	}, []);

	return (
		<div className="voe-background fixed inset-0 bg-cover bg-center bg-no-repeat overflow-y-auto">
			{/* Background Overlay */}
			<div className="fixed inset-0 bg-black/40" />

			<div className="relative min-h-screen flex items-center justify-center p-4">
				<div className="w-full max-w-md bg-slate-600/60 backdrop-blur-sm rounded-lg shadow-xl p-8">
					<div className="text-center mb-8">
						<h1 className="title-glow text-3xl font-bold text-white mb-2">
							Vale of Eternity
						</h1>
						<p className="text-slate-300">
							{isSignUp ? t("createAccount") : t("signInAccount")}
						</p>
					</div>

					{/* Form */}
					{isSignUp ? (
						<SignUp
							onSubmit={onSignUpSubmit}
							onSwitchToSignIn={() => setIsSignUp(false)}
						/>
					) : (
						<form
							onSubmit={signInForm.handleSubmit(onSignInSubmit)}
							className="space-y-4"
						>
							<div>
								<label className="block text-sm font-medium text-slate-300 mb-2">
									{t("username")}
								</label>
								<input
									{...signInForm.register("username")}
									type="text"
									placeholder={t("enterUsername")}
									className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
								/>
								{signInForm.formState.errors.username && (
									<p className="text-red-400 text-sm mt-1">
										{signInForm.formState.errors.username.message}
									</p>
								)}
							</div>

							<div>
								<label className="block text-sm font-medium text-slate-300 mb-2">
									{t("password")}
								</label>
								<input
									{...signInForm.register("password")}
									type="password"
									placeholder={t("enterPassword")}
									className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
								/>
								{signInForm.formState.errors.password && (
									<p className="text-red-400 text-sm mt-1">
										{signInForm.formState.errors.password.message}
									</p>
								)}
							</div>

							<button
								type="submit"
								className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 cursor-pointer"
							>
								{t("signIn")}
							</button>

							{authError && (
								<p className="text-red-400 text-sm text-center mt-2">
									{authError === "Incorrect username or password" ? t("incorrectCredentials") : authError}
								</p>
							)}

							<div className="text-center mt-4">
								<p className="text-slate-300">
									{t("noAccount")}{" "}
									<button
										type="button"
										onClick={() => setIsSignUp(true)}
										className="text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
									>
										{t("signUp")}
									</button>
								</p>
							</div>
						</form>
					)}

					{/* SSO option */}
					{!isSignUp && (
						<>
							<div className="flex items-center my-6">
								<div className="flex-1 border-t border-slate-600"></div>
								<span className="px-3 text-slate-300 text-sm">{t("or")}</span>
								<div className="flex-1 border-t border-slate-600"></div>
							</div>

							<button
								onClick={handleGoogleAuth}
								className="w-full flex items-center justify-center gap-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 border border-slate-600 cursor-pointer"
							>
								<i className="fa-brands fa-google"></i>
								{isSignUp ? t("signUpGoogle") : t("signInGoogle")}
							</button>
						</>
					)}
				</div>
			</div>
		</div>
	);
}
