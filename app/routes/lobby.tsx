import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import type { Route } from "./+types/lobby";
import { useUser } from "../contexts/UserContext";
import { socket } from "../sockets/connection";
import {
	LobbyEvents,
	RoomEvents,
	type RoomCreatePayload,
	type RoomJoinPayload,
	type RoomJoinedPayload,
	type RoomCommandResult,
	type RoomInfo,
} from "../sockets/contract";

import AppHeader from "~/components/AppHeader";
import { JoinRoomModal } from "../components/JoinRoomModal";
import {
	RoomSettingsModal,
	type RoomSettingsFormData,
} from "~/components/RoomSettingsModal";
import { useI18n } from "../i18n";

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "Lobby - Vale of Eternity" },
		{ name: "description", content: "Vale of Eternity Board Game" },
	];
}

export default function Lobby() {
	const navigate = useNavigate();
	const location = useLocation();
	const { user } = useUser();
	const { lang, t } = useI18n();
	const [rooms, setRooms] = useState<RoomInfo[]>([]);
	const [roomSort, setRoomSort] = useState<{ key: "name" | "host" | "players" | "pace" | "status" | "access"; direction: "asc" | "desc" }>({ key: "name", direction: "asc" });
	const [searchQuery, setSearchQuery] = useState("");
	const [showCreateModal, setShowCreateModal] = useState(false);
	const [pendingJoinRoom, setPendingJoinRoom] = useState<RoomInfo | null>(null);

	const [membership, setMembership] = useState<Pick<RoomInfo, "id"> | null>(null);
	const membershipDialogRef = useRef<HTMLDialogElement>(null);
	const pendingCommand = useRef(false);
	const autoResumeAttempted = useRef(false);
	const skipAutoResume = location.state?.skipAutoResume === true;

	useEffect(() => {
		if (user && membership) membershipDialogRef.current?.showModal();
	}, [user, membership]);

	useEffect(() => {
		if (!user) return;

		const refreshRooms = () => { socket.emit(LobbyEvents.GET_ROOMS); };
		const onRooms = (data: RoomInfo[]) => setRooms(data);
		const onRoomChanged = (room: RoomInfo) => setRooms((prev) =>
			prev.some((r) => r.id === room.id)
				? prev.map((r) => (r.id === room.id ? room : r))
				: [...prev, room],
		);
		const onRoomRemoved = (roomId: string) => {
			setRooms((prev) => prev.filter((r) => r.id !== roomId));
			setMembership((prev) => prev?.id === roomId ? null : prev);
		};
		const onMembership = (room: RoomInfo | null) => setMembership(room);

		socket.on(LobbyEvents.ROOMS, onRooms);
		socket.on(LobbyEvents.ROOM_ADDED, onRoomChanged);
		socket.on(LobbyEvents.ROOM_UPDATED, onRoomChanged);
		socket.on(LobbyEvents.ROOM_REMOVED, onRoomRemoved);
		socket.on(RoomEvents.MEMBERSHIP, onMembership);
		socket.on("connect", refreshRooms);
		if (socket.connected) refreshRooms();

		return () => {
			socket.off(LobbyEvents.ROOMS, onRooms);
			socket.off(LobbyEvents.ROOM_ADDED, onRoomChanged);
			socket.off(LobbyEvents.ROOM_UPDATED, onRoomChanged);
			socket.off(LobbyEvents.ROOM_REMOVED, onRoomRemoved);
			socket.off(RoomEvents.MEMBERSHIP, onMembership);
			socket.off("connect", refreshRooms);
		};
	}, [user]);

	const filteredRooms = rooms.filter(
		(room) =>
			room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			room.hostUsername.toLowerCase().includes(searchQuery.toLowerCase()),
	).sort((a, b) => {
		let result = 0;
		switch (roomSort.key) {
			case "name": result = a.name.localeCompare(b.name); break;
			case "host": result = a.hostUsername.localeCompare(b.hostUsername); break;
			case "players": {
				const fillA = a.currentPlayers / a.maxPlayers;
				const fillB = b.currentPlayers / b.maxPlayers;
				result = fillB - fillA || a.currentPlayers - b.currentPlayers || a.maxPlayers - b.maxPlayers;
				break;
			}
			case "pace": {
				const paceOrder = { chill: 0, slow: 1, fast: 2 };
				result = paceOrder[a.pace] - paceOrder[b.pace];
				break;
			}
			case "status": {
				const statusOrder = { waiting: 0, "in-progress": 1, finished: 2 };
				result = statusOrder[a.status] - statusOrder[b.status];
				break;
			}
			case "access": result = Number(a.isPrivate) - Number(b.isPrivate); break;
		}
		return (roomSort.direction === "asc" ? result : -result) || a.id.localeCompare(b.id);
	});
	const toggleRoomSort = (key: typeof roomSort.key) => setRoomSort((current) => ({
		key,
		direction: current.key === key ? (current.direction === "asc" ? "desc" : "asc") : key === "players" ? "desc" : "asc",
	}));
	const sortHeader = (label: string, key: typeof roomSort.key, align: "left" | "center" = "left") => (
		<button type="button" onClick={() => toggleRoomSort(key)} className={`inline-flex items-center gap-1 hover:text-white ${align === "center" ? "justify-center" : ""}`} aria-label={`${label}, ${roomSort.key === key ? (roomSort.direction === "asc" ? "ascending" : "descending") : "not sorted"}`}>
			{label}
			<i className={`fa-solid ${roomSort.key === key ? (roomSort.direction === "asc" ? "fa-arrow-up" : "fa-arrow-down") : "fa-sort"} text-[10px]`} aria-hidden="true" />
		</button>
	);

	const handleJoin = (room: RoomInfo) => {
		if (room.status === "finished" || (!room.allowSpectators &&
			(room.status !== "waiting" || room.currentPlayers >= room.maxPlayers))) return;

		if (room.isPrivate) {
			setPendingJoinRoom(room);
			return;
		}

		emitJoin(room.id, undefined);
	};

	const sendRoomCommand = useCallback(async (
		event: typeof RoomEvents.CREATE | typeof RoomEvents.JOIN | typeof RoomEvents.RESUME,
		payload: RoomCreatePayload | RoomJoinPayload,
		automatic = false,
	) => {
		if (pendingCommand.current) return;
		pendingCommand.current = true;
		try {
			const result: RoomCommandResult<RoomJoinedPayload> = await socket
				.timeout(5000).emitWithAck(event, payload);
			if (result.ok) {
				navigate(`/game-room/${result.roomDetail.id}`, {
					replace: automatic,
					state: { roomDetail: result.roomDetail },
				});
				return;
			}
			if (result.code === "ALREADY_IN_ROOM" && result.roomId) {
				setMembership({ id: result.roomId });
			} else if (event === RoomEvents.RESUME) {
				setMembership(null);
			}
			toast.error(
				result.code === "WRONG_PASSWORD" ? t("incorrectRoomPassword") : result.message,
				{ toasterId: "main-toaster" },
			);
		} catch {
			toast.error(t("roomRequestTimeout"), { toasterId: "main-toaster" });
			if (socket.connected) socket.emit(LobbyEvents.GET_ROOMS);
		} finally {
			pendingCommand.current = false;
		}
	}, [navigate, t]);

	useEffect(() => {
		if (!user || !membership || skipAutoResume || autoResumeAttempted.current) return;
		// Attempt once per lobby visit. A failed request keeps the manual retry
		// available instead of repeatedly taking the room from another tab.
		autoResumeAttempted.current = true;
		void sendRoomCommand(RoomEvents.RESUME, { roomId: membership.id }, true);
	}, [user, membership, skipAutoResume, sendRoomCommand]);

	if (!user) return null;

	const emitJoin = (roomId: string, password?: string) =>
		sendRoomCommand(RoomEvents.JOIN, { roomId, password });

	const handleCreateRoom = () => {
		setShowCreateModal(true);
	};

	const handleCreate = (data: RoomSettingsFormData) => {
		const payload: RoomCreatePayload = {
			name: data.name,
			pace: data.pace,
			isPrivate: !!data.password,
			maxPlayers: data.maxPlayers,
			allowSpectators: data.allowSpectators,
			password: data.password || undefined,
		};

		void sendRoomCommand(RoomEvents.CREATE, payload);
		setShowCreateModal(false);
	};

	return (
		<>
			<div className="voe-background fixed inset-0 bg-cover bg-center bg-no-repeat overflow-y-auto">
				{/* Background Overlay */}
				<div className="fixed inset-0 bg-black/50" />

				<div className="relative min-h-screen flex flex-col">
					<AppHeader />

					{/* Main Content */}
					<main className="flex-1 p-6">
						<div className="mx-auto w-full max-w-screen-2xl">
							<div className="bg-slate-600/60 backdrop-blur-sm rounded-lg shadow-xl p-6">
								{/* Panel Header */}
								<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
									<div>
										<h2 className="text-xl font-bold text-white">{t("gameLobby")}</h2>
										<p className="text-slate-400 text-sm mt-0.5">
											{t("roomsAvailable", {
												count: filteredRooms.length,
												plural: filteredRooms.length !== 1 ? "s" : "",
											})}
										</p>
									</div>
									<div className="flex items-center gap-3 w-full sm:w-auto">
										{/* Search */}
										<div className="relative flex-1 sm:flex-none">
											<i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
											<input
												type="text"
												placeholder={t("searchRooms")}
												value={searchQuery}
												onChange={(e) => setSearchQuery(e.target.value)}
												className="w-full sm:w-52 pl-9 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
											/>
										</div>
										{/* Create Room */}
										<button
											onClick={handleCreateRoom}
											className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 cursor-pointer text-sm whitespace-nowrap"
										>
											<i className="fa-solid fa-plus" />
											{t("createRoom")}
										</button>
									</div>
								</div>

								{/* Rooms Table */}
								<div className="overflow-x-auto">
									<table className="w-full">
										<thead>
											<tr className="border-b border-slate-600">
												<th className="text-left text-slate-400 text-xs font-semibold uppercase tracking-wide pb-3 pr-4">
													{sortHeader(t("roomName"), "name")}
												</th>
												<th className="text-left text-slate-400 text-xs font-semibold uppercase tracking-wide pb-3 pr-4">
													{sortHeader(t("host"), "host")}
												</th>
												<th className="text-center text-slate-400 text-xs font-semibold uppercase tracking-wide pb-3 pr-4">
													{sortHeader(t("players"), "players", "center")}
												</th>
												<th className="text-center text-slate-400 text-xs font-semibold uppercase tracking-wide pb-3 pr-4">
													{sortHeader(t("pace"), "pace", "center")}
												</th>
												<th className="text-center text-slate-400 text-xs font-semibold uppercase tracking-wide pb-3 pr-4">
													{sortHeader(t("status"), "status", "center")}
												</th>
												<th className="text-center text-slate-400 text-xs font-semibold uppercase tracking-wide pb-3 pr-4">
													{sortHeader(t("access"), "access", "center")}
												</th>
												<th className="pb-3" />
											</tr>
										</thead>
										<tbody className="divide-y divide-slate-700/50">
											{filteredRooms.length === 0 ? (
												<tr>
													<td
														colSpan={7}
														className="text-center text-slate-400 py-10 text-sm"
													>
														<i className="fa-solid fa-dungeon text-slate-600 text-3xl mb-3 block" />
														{t("noRooms")}
													</td>
												</tr>
											) : (
												filteredRooms.map((room) => {
													const isFull =
														room.currentPlayers === room.maxPlayers;
													const isJoinable =
														room.status !== "finished" &&
														((room.status === "waiting" && !isFull) || room.allowSpectators);

													return (
														<tr
															key={room.id}
															className="hover:bg-slate-700/30 transition-colors duration-150"
														>
															{/* Room Name */}
															<td className="py-3.5 pr-4">
																<span className="text-white font-medium">
																	{room.name}
																</span>
															</td>

															{/* Host */}
															<td className="py-3.5 pr-4">
																<span className="text-slate-300 text-sm">
																	{room.hostUsername}
																</span>
															</td>

															{/* Players */}
															<td className="py-3.5 pr-4 text-center">
																<span
																	className={`text-sm font-medium ${isFull ? "text-red-400" : "text-slate-300"}`}
																>
																	{room.currentPlayers}/{room.maxPlayers}
																	{(room.allowSpectators || !!room.currentSpectators) && (
																		<span className="ml-2 whitespace-nowrap text-slate-300" aria-label={`${t("spectators")}: ${room.currentSpectators ?? 0}`}>
																			<i className="fa-solid fa-eye mr-1" aria-hidden="true" />
																			{room.currentSpectators ?? 0}
																		</span>
																	)}
																</span>
															</td>

															{/* Pace */}
															<td className="py-3.5 pr-4 text-center">
																<span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 bg-sky-900/40 px-2.5 py-1 rounded-full border border-sky-700/40">
																	<i
																		className={`${
																			room.pace === "chill"
																				? "fa-solid fa-mug-hot"
																				: room.pace === "slow"
																					? "fa-solid fa-hourglass-half"
																					: "fa-solid fa-bolt"
																		} text-[10px]`}
																	/>
																	{t(room.pace)}
																</span>
															</td>

															{/* Status Badge */}
															<td className="py-3.5 pr-4 text-center">
																{room.status === "waiting" ? (
																	<span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-900/40 px-2.5 py-1 rounded-full border border-emerald-700/40">
																		<span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
																		{t("waiting")}
																	</span>
																) : (
																	<span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 bg-amber-900/40 px-2.5 py-1 rounded-full border border-amber-700/40">
																		<span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
																		{t(room.status === "finished" ? "gameOver" : "inProgress")}
																	</span>
																)}
															</td>

															{/* Lock Icon */}
															<td className="py-3.5 pr-4 text-center">
																{room.isPrivate ? (
																	<i
																		className="fa-solid fa-lock text-amber-400 text-sm"
																		title={t("passwordProtected")}
																	/>
																) : (
																	<i
																		className="fa-solid fa-lock-open text-slate-500 text-sm"
																		title={t("open")}
																	/>
																)}
															</td>

															{/* Join Button */}
															<td className="py-3.5 text-right">
																<button
																	onClick={() => handleJoin(room)}
																	disabled={!isJoinable}
																	className="text-sm font-semibold py-1.5 px-4 rounded-lg transition-colors duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed bg-blue-600/80 hover:enabled:bg-blue-600 text-white"
																>
																	{t(isJoinable && (isFull || room.status === "in-progress") ? "joinAsSpectator" : "join")}
																</button>
															</td>
														</tr>
													);
												})
											)}
										</tbody>
									</table>
								</div>

								{/* Legend */}
								<div className="flex items-center gap-5 mt-5 pt-4 border-t border-slate-700/50">
									<span className="flex items-center gap-1.5 text-xs text-slate-400">
										<i className="fa-solid fa-lock text-amber-400" />
										{t("private")}
									</span>
									<span className="flex items-center gap-1.5 text-xs text-slate-400">
										<i className="fa-solid fa-lock-open text-slate-500" />
										{t("public")}
									</span>
								</div>
							</div>
						</div>
					</main>
				</div>
			</div>

			{membership && (
				<dialog
					ref={membershipDialogRef}
					aria-labelledby="existing-room-message"
					onCancel={(event) => event.preventDefault()}
					className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-600/70 bg-slate-900 p-8 text-center text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
				>
					<p id="existing-room-message" className="mb-6 text-base font-semibold leading-relaxed text-slate-100">
						{t("existingRoom")}
					</p>
					<button
						type="button"
						autoFocus
						onClick={() => void sendRoomCommand(RoomEvents.RESUME, { roomId: membership.id })}
						className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
					>
						<i className="fa-solid fa-arrow-rotate-left" aria-hidden="true" />
						{t("returnToRoom")}
					</button>
				</dialog>
			)}

			{/* Create Room Modal */}
			{showCreateModal && (
				<RoomSettingsModal
					defaultRoomName={
						lang === "ko" ? `${user.username}의 방` : `${user.username}'s Room`
					}
					onClose={() => setShowCreateModal(false)}
					onSave={handleCreate}
				/>
			)}

			{/* Join Room Modal (private rooms) */}
			{pendingJoinRoom && (
				<JoinRoomModal
					roomName={pendingJoinRoom.name}
					onClose={() => setPendingJoinRoom(null)}
					onJoin={(password) => {
						setPendingJoinRoom(null);
						emitJoin(pendingJoinRoom.id, password);
					}}
				/>
			)}
		</>
	);
}
