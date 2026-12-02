import { useEffect, useRef, useState } from "react";
import { socket } from "../sockets/connection";
import { GameEvents, type GameActionPayload, type ServerGameState } from "../sockets/contract";
import { CardRepo } from "../data/CardRepo";
import { CardImage } from "./CardStack";
import { StoneRow } from "./StoneRow";
import { useI18n } from "../i18n";
import type { Phase } from "../types/game";

type Entry = Omit<GameActionPayload, "action"> & {
	action: GameActionPayload["action"] | "phase-transition";
	receivedAt: number;
	id: number;
	round?: number | null;
	phase?: Phase;
};

function normalizePhase(value: string | undefined): Phase | undefined {
	const phase = value?.trim().toLowerCase();
	return phase === "hunting" || phase === "action" || phase === "resolution" || phase === "finished"
		? phase : undefined;
}

export function GameEventHistory({ roomId }: { roomId: string }) {
	const { t, lang, cardName, phaseName } = useI18n();
	const [entries, setEntries] = useState<Entry[]>([]);
	const [open, setOpen] = useState(false);
	const [flash, setFlash] = useState(false);
	const viewport = useRef<HTMLDivElement>(null);
	const panel = useRef<HTMLElement>(null);
	const following = useRef(true);
	const isOpen = useRef(false);
	const sequence = useRef(0);
	const latestPhase = useRef<Entry | null>(null);

	useEffect(() => {
		const receive = (payload: GameActionPayload) => {
			const entry = {
				...payload,
				receivedAt: Date.now(),
				id: ++sequence.current,
			};
			setEntries((previous) =>
				payload.action === "start"
					? [entry, ...(latestPhase.current ? [latestPhase.current] : [])]
					: [...previous, entry],
			);
			if (payload.action === "start") following.current = true;
			if (!isOpen.current || !following.current) {
				setFlash(true);
				window.setTimeout(() => setFlash(false), 1500);
			}
		};
		socket.on(GameEvents.ACTION, receive);
		const receivePhase = (state: Partial<ServerGameState>) => {
			if (state.roomId !== roomId) return;
			const round = state.round;
			const phase = normalizePhase(state.phase);
			if (!phase || round == null) return;
			if (latestPhase.current?.round === round && latestPhase.current.phase === phase) return;
			const entry: Entry = { action: "phase-transition", userId: "", username: "", receivedAt: Date.now(), id: ++sequence.current, round, phase };
			latestPhase.current = entry;
			setEntries(previous => [...previous, entry]);
			if (!isOpen.current || !following.current) {
				setFlash(true);
				window.setTimeout(() => setFlash(false), 1500);
			}
		};
		socket.on(GameEvents.STATE, receivePhase);
		socket.on(GameEvents.STATE_DELTA, receivePhase);
		return () => {
			socket.off(GameEvents.ACTION, receive);
			socket.off(GameEvents.STATE, receivePhase);
			socket.off(GameEvents.STATE_DELTA, receivePhase);
		};
	}, [roomId]);

	useEffect(() => {
		if (!open) return;
		const onPointerDown = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!panel.current?.contains(event.target)
			) {
				isOpen.current = false;
				setOpen(false);
			}
		};
		document.addEventListener("pointerdown", onPointerDown);
		return () => document.removeEventListener("pointerdown", onPointerDown);
	}, [open]);

	useEffect(() => {
		if (open && following.current && viewport.current) {
			viewport.current.scrollTop = viewport.current.scrollHeight;
		}
	}, [entries, open]);

	const verbs = {
		start: t("gameStarted"),
		"hunt-pick": t("hunted"),
		sell: t("sold"),
		tame: t("tamed"),
		summon: t("summonedLog"),
		remove: t("removed"),
		activate: t("activated"),
		"end-turn": t("endedTurn"),
		respond: lang === "ko" ? "선택을 완료했습니다" : "resolved a choice",
		interaction: t("isResponding"),
		"phase-transition": "",
	};
	const title = lang === "ko" ? "게임 기록" : "Game history";
	return (
		<aside
			ref={panel}
			className="fixed bottom-3 right-3 z-40 w-[min(24rem,calc(100vw-1.5rem))] rounded-xl border border-slate-600 bg-slate-950/95 text-slate-200 shadow-2xl"
		>
			<button
				type="button"
				className="flex w-full cursor-pointer items-center justify-between gap-3 p-3 text-sm font-semibold"
				aria-expanded={open}
				aria-controls="game-event-history"
				onClick={() => {
					isOpen.current = !open;
					following.current = true;
					setOpen(!open);
				}}
			>
				<span>
					{title}
					{flash && !open && (
						<span className="highlight-flash ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full text-xs">
							!
						</span>
					)}
				</span>
				<span aria-hidden="true">{open ? "▾" : "▴"}</span>
			</button>
			{open && (
				<div id="game-event-history">
					<div
						ref={viewport}
						role="region"
						aria-label={title}
						tabIndex={0}
						className="max-h-[45vh] overflow-y-auto overscroll-contain border-t border-slate-700 px-3"
						onScroll={() => {
							const el = viewport.current!;
							following.current =
								el.scrollHeight - el.scrollTop - el.clientHeight < 32;
						}}
					>
						{entries.length === 0 && (
							<p className="py-4 text-sm text-slate-400">
								{lang === "ko"
									? "아직 기록된 행동이 없습니다."
									: "No actions recorded yet."}
							</p>
						)}
						<ol>
							{entries.map((entry) => {
								const phase = normalizePhase(entry.phase);
								const card =
									entry.cardId != null ? CardRepo[entry.cardId] : undefined;
								return (
									<li
										key={entry.id}
										className={`flex items-center gap-3 border-b border-slate-800 py-2 text-sm ${entry.action === "phase-transition" ? "justify-center text-amber-300" : ""}`}
									>
										{card && <CardImage card={card} width={45} height={68} />}
										<div className="min-w-0 flex-1">
											<time
												className="text-xs text-slate-500"
												dateTime={new Date(entry.receivedAt).toISOString()}
											>
												{new Date(entry.receivedAt).toLocaleTimeString([], {
													hour: "2-digit",
													minute: "2-digit",
													second: "2-digit",
												})}
											</time>
											<p>
												{entry.action === "phase-transition" ? (
													<>{t("round")} {entry.round} &middot; {phase ? phaseName(phase) : entry.phase}</>
												) : <>
												<strong>{entry.username}</strong> {verbs[entry.action]}{" "}
												{card ? (
													<span className="text-amber-200">
														{cardName(card)}
													</span>
												) : entry.cardId != null && entry.cardId > 0 ? (
													`#${entry.cardId}`
												) : (
													""
												)}
												</>}
											</p>
											{entry.stonesGained && (
												<StoneRow
													stones={{
														red: entry.stonesGained.red ?? 0,
														blue: entry.stonesGained.blue ?? 0,
														purple: entry.stonesGained.purple ?? 0,
													}}
													size="sm"
												/>
											)}
										</div>
									</li>
								);
							})}
						</ol>
					</div>
				</div>
			)}
		</aside>
	);
}
