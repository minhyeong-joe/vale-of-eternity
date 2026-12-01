import { useEffect, useRef, useState } from "react";
import { CardRepo } from "../data/CardRepo";
import { CardImage, DescSprite } from "./CardStack";
import { useI18n } from "../i18n";

export function CardRepository() {
	const { lang, cardName, familyName, t } = useI18n();
	const [query, setQuery] = useState("");
	const [selectedId, setSelectedId] = useState<number | null>(null);
	const selected = selectedId === null ? null : CardRepo[selectedId];
	const detailsRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (selectedId !== null) detailsRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
	}, [selectedId]);
	const cards = Object.values(CardRepo).filter((card) =>
		`${card.name} ${cardName(card)}`.toLowerCase().includes(query.trim().toLowerCase()),
	);
	return <section className="p-3 text-slate-200">
		<h2 className="text-xl font-bold mb-4">{lang === "ko" ? "카드 목록" : "Card Repository"}</h2>
		<input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
			aria-label={lang === "ko" ? "카드 검색" : "Search cards"}
			placeholder={lang === "ko" ? "카드 검색…" : "Search cards…"}
			className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 mb-5" />
		{selected && <div ref={detailsRef} className="mb-5 rounded-lg border border-slate-600 bg-slate-800 p-4" aria-live="polite">
			<div className="flex justify-between gap-3 mb-3">
				<h3 className="font-bold">{cardName(selected)} · {familyName(selected.family)} · {t("cost")} {selected.cost}</h3>
				<button type="button" onClick={() => setSelectedId(null)} aria-label={t("close")} className="cursor-pointer"><i className="fa-solid fa-xmark" aria-hidden="true" /></button>
			</div>
			{selected.effects.map((effect, i) => <div key={i} className="flex flex-wrap items-center gap-1 mb-2">
				<DescSprite name={`description-${effect.type}`} />
				{(lang === "ko" && effect.descriptionKo ? effect.descriptionKo : effect.description).map((token, j) =>
					typeof token === "string" ? <span key={j}>{token}</span> : <DescSprite key={j} name={token.sprite} />)}
			</div>)}
		</div>}
		<div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-5">
			{cards.map((card) => <div key={card.id} className="flex flex-col items-center gap-2">
				<button type="button" onClick={() => setSelectedId(card.id)} aria-label={cardName(card)} aria-pressed={selectedId === card.id}
					className="rounded cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400">
					<CardImage card={card} width={140} height={210} />
				</button>
				<span className="text-sm text-center">{cardName(card)}</span>
			</div>)}
		</div>
		{cards.length === 0 && <p>{lang === "ko" ? "검색 결과가 없습니다." : "No cards found."}</p>}
	</section>;
}
