import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useUser } from "../contexts/UserContext";
import { useI18n } from "../i18n";

export function UserSettings({ inline = false }: { inline?: boolean }) {
	const { user, logout } = useUser();
	const { lang, toggleLang, t } = useI18n();
	const navigate = useNavigate();
	const details = useRef<HTMLDetailsElement>(null);
	const trigger = useRef<HTMLElement>(null);
	const username = user?.username ?? t("guest");

	useEffect(() => {
		const closeOnOutsidePress = (event: PointerEvent) => {
			const menu = details.current;
			if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
		};
		document.addEventListener("pointerdown", closeOnOutsidePress);
		return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
	}, []);

	return (
		<details
			ref={details}
			className="relative z-10 min-w-0 text-sm"
			onBlur={(event) => {
				if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
			}}
			onKeyDown={(event) => {
				if (event.key !== "Escape" || !event.currentTarget.open) return;
				event.stopPropagation();
				event.currentTarget.open = false;
				trigger.current?.focus();
			}}
		>
			<summary
				ref={trigger}
				title={username}
				className={`flex cursor-pointer list-none items-center gap-2 rounded-lg text-slate-300 hover:text-white [&::-webkit-details-marker]:hidden ${inline ? "px-3 py-2" : "py-1"}`}
			>
				<i className="fa-solid fa-user shrink-0 text-slate-400" aria-hidden="true" />
				<span className="max-w-32 truncate">{username}</span>
				<i className="fa-solid fa-chevron-down shrink-0 text-[10px]" aria-hidden="true" />
			</summary>
			<div className={`w-max ${inline ? "ml-5" : "absolute right-0 top-full mt-2 rounded-lg border border-slate-600 bg-slate-900 shadow-lg"}`}>
				<div role="group" aria-label={t("switchLanguage")} className="flex items-center gap-2 px-3 py-2 text-xs">
					<button type="button" lang="en" aria-pressed={lang === "en"} onClick={() => { if (lang !== "en") toggleLang(); }} className="cursor-pointer rounded px-1 py-1 text-slate-400 hover:text-white aria-pressed:font-semibold aria-pressed:text-white">
						ENG
					</button>
					<span className="text-slate-500" aria-hidden="true">|</span>
					<button type="button" lang="ko" aria-pressed={lang === "ko"} onClick={() => { if (lang !== "ko") toggleLang(); }} className="cursor-pointer rounded px-1 py-1 text-slate-400 hover:text-white aria-pressed:font-semibold aria-pressed:text-white">
						한국어
					</button>
				</div>
				<button
					type="button"
					onClick={() => {
						logout();
						navigate("/", { replace: true });
					}}
					className="flex w-full cursor-pointer items-center gap-2 rounded-b-lg border-t border-slate-700 px-4 py-2 text-left text-slate-300 hover:bg-slate-800 hover:text-white"
				>
					<i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
					{t("signOut")}
				</button>
			</div>
		</details>
	);
}
