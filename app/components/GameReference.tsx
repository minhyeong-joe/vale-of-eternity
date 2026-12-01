import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RuleBookContent } from "./RuleBookContent";
import { CardRepository } from "./CardRepository";
import { useI18n } from "../i18n";

export function GameReference() {
	const { lang, toggleLang, t } = useI18n();
	const [view, setView] = useState<"rules" | "cards" | null>(null);
	const dialog = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		if (view) dialog.current?.showModal();
	}, [view]);
	const title = view === "rules" ? t("ruleBook") : lang === "ko" ? "카드 목록" : "Card Repository";
	return <>
		<div className="flex flex-wrap items-center justify-end gap-4 border-b border-slate-700/50 bg-slate-900/80 px-4 py-2 text-xs text-slate-300">
			<button type="button" onClick={() => setView("rules")} className="hover:text-white cursor-pointer">
				<i className="fa-solid fa-book mr-2" aria-hidden="true" />{t("ruleBook")}
			</button>
			<button type="button" onClick={() => setView("cards")} className="hover:text-white cursor-pointer">
				<i className="fa-solid fa-layer-group mr-2" aria-hidden="true" />{lang === "ko" ? "카드 목록" : "Card Repository"}
			</button>
			<div className="flex items-center gap-2" aria-label={t("switchLanguage")}>
				{(["en", "ko"] as const).map((value, i) => <span key={value} className="flex gap-2">
					{i > 0 && <span aria-hidden="true">|</span>}
					<button type="button" aria-pressed={lang === value} onClick={() => { if (lang !== value) toggleLang(); }}
						className={`cursor-pointer ${lang === value ? "text-white font-bold" : "text-slate-400 hover:text-white"}`}>
						{value === "en" ? "ENG" : "KOR"}
					</button>
				</span>)}
			</div>
		</div>
		{view && createPortal(<dialog ref={dialog} aria-labelledby="game-reference-title"
			onCancel={() => setView(null)} onClose={() => setView(null)}
			className="m-auto h-[90dvh] max-h-[90dvh] w-[min(1100px,96vw)] max-w-none rounded-xl border border-slate-600 bg-slate-900 p-0 text-white backdrop:bg-black/70">
			<div className="flex h-full min-h-0 flex-col">
				<div className="flex items-center justify-between gap-3 border-b border-slate-700 p-4">
					<h2 id="game-reference-title" className="font-bold">{title}</h2>
					<button type="button" autoFocus onClick={() => setView(null)} className="rounded-lg bg-slate-700 px-3 py-2 hover:bg-slate-600 cursor-pointer">
						<i className="fa-solid fa-xmark mr-2" aria-hidden="true" />{t("close")}
					</button>
				</div>
				<div className="min-h-0 flex-1 overflow-auto">{view === "rules" ? <RuleBookContent /> : <CardRepository />}</div>
			</div>
		</dialog>, document.body)}
	</>;
}
