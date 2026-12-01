import { useState } from "react";
import { CardRepo } from "../data/CardRepo";
import { CardImage, DescSprite } from "./CardStack";
import type { Family } from "../types/game";
import { useI18n } from "../i18n";

const FILTERS = ["all", "fire", "water", "earth", "wind", "dragon"] as const;

export function CardRepository() {
 const { lang, cardName, familyName } = useI18n();
 const [family, setFamily] = useState<Family | "all">("all");
 const cards = Object.values(CardRepo).filter((card) => family === "all" || card.family === family);

 return <section className="p-3 text-slate-200">
  <h2 className="text-xl font-bold mb-4">{lang === "ko" ? "카드 목록" : "Card Repository"}</h2>
  <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label={lang === "ko" ? "속성 필터" : "Filter by family"}>
   {FILTERS.map((value) => {
    const label = value === "all" ? (lang === "ko" ? "모든 속성" : "All families") : familyName(value);
    return <button key={value} type="button" onClick={() => setFamily(value)}
     aria-label={label} title={label} aria-pressed={family === value}
     className={"flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 " + (family === value ? "border-amber-400 bg-amber-400/15 text-amber-300" : "border-slate-600 bg-slate-800 text-slate-300 hover:border-slate-400 hover:bg-slate-700")}>
     <span aria-hidden="true">
      {value === "all" ? <i className="fa-solid fa-asterisk text-xl" /> : <DescSprite name={"description-" + value} />}
     </span>
    </button>;
   })}
  </div>
  <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-5">
   {cards.map((card) => <div key={card.id} className="flex flex-col items-center gap-2">
    <CardImage card={card} width={140} height={210} />
    <span className="text-sm text-center">{cardName(card)}</span>
   </div>)}
  </div>
 </section>;
}
