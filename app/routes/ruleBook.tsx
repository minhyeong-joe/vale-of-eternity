import type { Route } from "./+types/ruleBook";
import { useUser } from "../contexts/UserContext";

import AppHeader from "~/components/AppHeader";

import {
	player,
	player2,
	mockGameState,
	mockActionGameState,
	ranked,
	RANK_MEDAL,
} from "~/data/mockUpGame";
import { PlayerArea, PlayerAvatar } from "~/components/PlayerArea";
import { GameBoard } from "~/components/GameBoard";
import { CardImage } from "~/components/CardStack";
import { CardRepo } from "~/data/CardRepo";
import { useI18n } from "~/i18n";

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "Rule Book - Vale of Eternity" },
		{
			name: "description",
			content: "Vale of Eternity Board Game rule book and interface guide",
		},
	];
}

export default function RuleBook() {
	const { user } = useUser();
	const { lang } = useI18n();
	const ko = lang === "ko";
	const text = (en: string, koText: string) => (ko ? koText : en);

	if (!user) return null;

	const handleBookmarkClick = (e: React.MouseEvent<HTMLSpanElement>) => {
		const targetId = e.currentTarget.getAttribute("data-jump");
		if (targetId) {
			const element = document.getElementById(targetId);
			if (element) {
				const yOffset = -20;
				const container = document.querySelector(".voe-background");
				const y =
					element.getBoundingClientRect().top +
					(container ? container.scrollTop : window.pageYOffset) +
					yOffset;
				if (container) {
					container.scrollTo({ top: y, behavior: "smooth" });
				} else {
					window.scrollTo({ top: y, behavior: "smooth" });
				}
				// Highlight effect
				setTimeout(() => {
					element.classList.add("highlight-flash");
				}, 500);
				setTimeout(() => {
					element.classList.remove("highlight-flash");
				}, 1);
			}
		}
	};

	return (
		<div className="voe-background fixed inset-0 bg-cover bg-center bg-no-repeat overflow-y-auto">
			{/* Background Overlay */}
			<div className="fixed inset-0 bg-black/50" />

			<div className="relative min-h-screen flex flex-col">
				<AppHeader />

				{/* Main Content */}
				<main className="flex-1 p-3">
					<div className="mx-auto w-full max-w-screen-2xl">
						<div className="bg-slate-600/60 backdrop-blur-sm rounded-lg shadow-xl p-5">
							<ul className="list-disc list-inside text-slate-300 mb-8">
								{/* Card Section */}
								<li className="text-xl font-semibold text-white my-8">
									{text("The Cards", "카드")}
								</li>

								<div className="flex flex-col sm:flex-row gap-4 mb-6">
									{/* card image */}
									<div className="flex-shrink-0 sm:text-center">
										<div className="relative inline-block">
											<img
												src="/assets/cards/fire/Salamander.webp"
												alt={text("cards", "카드")}
												className="rounded-lg border border-slate-500 shadow-xl w-[320px] max-w-full"
											/>
											<span
												className="absolute left-[10%] top-[57%] flex items-center justify-center w-10 h-10 bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl cursor-pointer"
												data-jump="card-name"
												onClick={handleBookmarkClick}
											>
												1
											</span>
											<span
												className="absolute left-[-6%] top-[15%] flex items-center justify-center w-10 h-10 bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl cursor-pointer"
												data-jump="card-summon-cost"
												onClick={handleBookmarkClick}
											>
												2
											</span>
											<span
												className="absolute left-[-6%] top-[3%] flex items-center justify-center w-10 h-10 bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl cursor-pointer"
												data-jump="card-family"
												onClick={handleBookmarkClick}
											>
												3
											</span>
											<span
												className="absolute left-[60%] top-[73%] flex items-center justify-center w-10 h-10 bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl cursor-pointer"
												data-jump="card-effect"
												onClick={handleBookmarkClick}
											>
												4
											</span>

											<span
												className="absolute left-[-6%] top-[73%] flex items-center justify-center w-10 h-10 bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl cursor-pointer"
												data-jump="card-effect-type"
												onClick={handleBookmarkClick}
											>
												5
											</span>
										</div>
									</div>
									{/* card description */}
									<div className="flex-shrink-5">
										<p className="text-slate-200 mb-4">
											{text(
												"Each card represents a creature",
												"각 카드는 하나의 생물을 나타냅니다",
											)}
										</p>
										<div className="flex items-center gap-1 mb-2">
											<span className="flex items-center justify-center w-10 h-10 aspect-square bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl mr-2">
												1
											</span>
											<p className="text-slate-200" id="card-name">
												{text("Name of the card", "카드 이름")}
											</p>
										</div>
										<div className="flex items-center gap-1 mb-2">
											<span className="flex items-center justify-center w-10 h-10 aspect-square bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl mr-2">
												2
											</span>
											<p
												className="text-slate-200 underline cursor-pointer"
												data-jump="summon-cost"
												onClick={handleBookmarkClick}
												id="card-summon-cost"
											>
												{text("Summoning cost", "소환 비용")}
											</p>
										</div>
										<div className="flex items-center gap-1 mb-2">
											<span className="flex items-center justify-center w-10 h-10 aspect-square bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl mr-2">
												3
											</span>
											<p className="text-slate-200" id="card-family">
												{text("Family of the card", "카드 속성")}
											</p>
										</div>
										<p className="text-slate-300/80 mb-4 mt-2 ml-12">
											{text(
												"There are 5 families in the game:",
												"게임에는 5가지 속성이 있습니다:",
											)}{" "}
											<span className="text-blue-400 font-bold">
												<span className="sprite description-water inline-block align-middle" />
												{text("Water", "물")}
											</span>
											,{" "}
											<span className="text-red-500 font-bold">
												<span className="sprite description-fire inline-block align-middle" />
												{text("Fire", "불")}
											</span>
											,{" "}
											<span className="text-green-500 font-bold">
												<span className="sprite description-earth inline-block align-middle" />
												{text("Earth", "대지")}
											</span>
											,{" "}
											<span className="text-pink-400 font-bold">
												<span className="sprite description-wind inline-block align-middle" />
												{text("Wind", "바람")}
											</span>
											, {text("and", "그리고")}{" "}
											<span className="text-purple-400 font-bold">
												<span className="sprite description-dragon inline-block align-middle" />
												{text("Dragon", "용")}
											</span>
											.{" "}
											{text(
												"Each family has its own unique play-style and mechanics.",
												"각 속성은 고유한 플레이 방식과 메커니즘을 가집니다.",
											)}
										</p>
										<div className="flex items-center gap-1 mb-2">
											<span className="flex items-center justify-center w-10 h-10 aspect-square bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl mr-2">
												4
											</span>
											<p className="text-slate-200" id="card-effect">
												{text("Effect of the card", "카드 효과")}
											</p>
										</div>
										<p className="text-slate-300/80 mb-4 mt-2 ml-12">
											{text(
												"There are various effect that give players benefits.",
												"플레이어에게 이득을 주는 다양한 효과가 있습니다.",
											)}
										</p>
										<div className="flex items-center gap-1 mb-2">
											<span className="flex items-center justify-center w-10 h-10 aspect-square bg-stone-400 font-bold text-lg rounded-full border border-slate-500 text-slate-800 shadow-xl mr-2">
												5
											</span>
											<p className="text-slate-200" id="card-effect-type">
												{text("Type of the effect", "효과 종류")}
											</p>
										</div>
										<p className="text-slate-300/80 mb-4 mt-2 ml-12">
											{text(
												"There are 4 types of effects:",
												"효과 종류는 다음과 같습니다:",
											)}{" "}
										</p>
										<div className="flex items-center gap-1">
											<div className="sprite description-instant x150 shadow-xl mr-2 ml-12" />
											<p className="text-slate-200">
												{text("Instant:", "즉발:")}
											</p>
										</div>
										<p className="text-slate-300/80 mb-4 ml-20">
											{text(
												"Triggers only when the card is being summoned.",
												"카드를 소환할 때에만 발동합니다.",
											)}
										</p>
										<div className="flex items-center gap-1">
											<div className="sprite description-permanent x150 shadow-xl mr-2 ml-12" />
											<p className="text-slate-200">
												{text("Permanent:", "지속:")}
											</p>
										</div>
										<p className="text-slate-300/80 mb-4 ml-20">
											{text(
												"Always active after the card has been summoned.",
												"카드가 소환된 뒤 항상 적용됩니다.",
											)}
										</p>
										<div className="flex items-center gap-1">
											<div className="sprite description-active x150 shadow-xl mr-2 ml-12" />
											<p className="text-slate-200">
												{text("Active:", "환기:")}
											</p>
										</div>
										<p className="text-slate-300/80 mb-4 ml-20">
											{text(
												"Activates once per round during the",
												"환기 단계 동안 라운드마다 한 번 발동할 수 있습니다:",
											)}{" "}
											<b
												className="cursor-pointer underline"
												onClick={handleBookmarkClick}
												data-jump="resolution-phase"
											>
												{text("Resolution Phase", "환기 단계")}
											</b>
										</p>
									</div>
								</div>
								{/* End of Card Section */}

								<hr className="border-slate-400/80 my-6" />

								{/* Magic Stone Section */}
								<li
									className="text-xl font-semibold text-white my-8"
									id="magic-stones"
								>
									{text("Magic Stones", "마법석")}
								</li>
								<p className="text-slate-200 mb-4">
									{text(
										"Players usually earn magic stones by",
										"플레이어는 보통 사냥한 카드를",
									)}{" "}
									<span
										className="cursor-pointer underline"
										onClick={handleBookmarkClick}
										data-jump="sell-card"
									>
										{text("selling cards", "판매하여")}
									</span>{" "}
									{text("that they hunted.", "마법석을 얻습니다.")}{" "}
									<span id="summon-cost">
										{text(
											"They can then use these magic stones to",
											"이 마법석을 사용해 손패의 카드를",
										)}{" "}
										<span
											className="cursor-pointer underline"
											onClick={handleBookmarkClick}
											data-jump="summon-card"
										>
											{text("summon a card", "소환")}
										</span>{" "}
										{text("from their hand or", "하거나 자신의")}{" "}
										<span
											className="cursor-pointer underline"
											onClick={handleBookmarkClick}
											data-jump="remove-card"
										>
											{text("remove a card", "카드를 제거")}
										</span>{" "}
										{text("from their", "할 수 있습니다:")}{" "}
										<span
											className="cursor-pointer underline"
											onClick={handleBookmarkClick}
											data-jump="player-area"
										>
											{text("area", "구역")}
										</span>
										.
									</span>{" "}
									{text(
										"There are 3 types of magic stones.",
										"마법석은 3종류입니다.",
									)}
								</p>
								<div className="flex sm:flex-row flex-col justify-start gap-8 mb-2">
									<div className="flex-col items-center justify-center gap-1 mb-2">
										<div className="sprite stone-1 mx-auto" />
										<p className="text-slate-300 text-center">
											{text(
												"Red stone is worth 1.",
												"빨간 마법석의 값은 1입니다.",
											)}
										</p>
									</div>
									<div className="flex-col items-center justify-center gap-1 mb-2">
										<div className="sprite stone-3 mx-auto" />
										<p className="text-slate-300 text-center">
											{text(
												"Blue stone is worth 3.",
												"파란 마법석의 값은 3입니다.",
											)}
										</p>
									</div>
									<div className="flex-col items-center justify-center gap-1 mb-2">
										<div className="sprite stone-6 mx-auto" />
										<p className="text-slate-300 text-center">
											{text(
												"Purple stone is worth 6.",
												"보라 마법석의 값은 6입니다.",
											)}
										</p>
									</div>
								</div>
								<p className="text-slate-300/80 mb-4 mt-2">
									{text(
										"*The value of magic stones can be adjusted by card effects, and these effects can stack.",
										"*마법석의 값은 카드 효과로 조정될 수 있으며, 이러한 효과는 중첩될 수 있습니다.",
									)}
								</p>
								<ul className="list-disc list-inside text-slate-300 mb-8 ml-6">
									<li className="text-green-400 mb-2">
										{text(
											"IMPORTANT: A player cannot have more than 4 magic stones, regardless of their type(s)",
											"중요: 플레이어는 종류와 관계없이 마법석을 4개보다 많이 보유할 수 없습니다.",
										)}
										<p className="text-slate-300/80 italic ml-6 mt-1">
											{text(
												"Hestia card's effect allows player to keep up to 6 magic stones.",
												"헤스티아의 효과는 플레이어가 마법석을 최대 6개까지 보유할 수 있게 합니다.",
											)}
										</p>
										<img
											src="/assets/cards/fire/Hestia.webp"
											alt={text("cards", "카드")}
											className="rounded-lg border border-slate-500 shadow-xl max-w-full ml-3 my-3"
										/>
									</li>
									<li className="mb-2">
										{text(
											"If a player exceeds this limit, they must keep 4 magic stones and discard the rest.",
											"플레이어가 이 한도를 넘으면 마법석 4개만 남기고 나머지는 버려야 합니다.",
										)}
									</li>
									<li>
										{text(
											"Players do not receive change when they pay more than the required cost.",
											"필요 비용보다 많이 지불해도 거스름은 받지 않습니다.",
										)}
									</li>
									{/* End of Magic Stone Section */}

									<hr className="border-slate-400/80 my-6" />

									{/* Area Section */}
								</ul>
								<li
									className="text-xl font-semibold text-white my-8"
									id="player-area"
								>
									{text("The Area", "구역")}
								</li>
								<p className="text-slate-200 mb-4">
									{text(
										"An area is a zone that a player uses to display the card that they have summoned.",
										"구역은 플레이어가 소환한 카드를 놓아 두는 공간입니다.",
									)}
									<li className="my-2">
										{text(
											"The max number of summoned cards that each player may have in their area is equal to the number of the current round.",
											"각 플레이어가 자신의 구역에 둘 수 있는 소환 카드의 최대 수는 현재 라운드 수와 같습니다.",
										)}{" "}
										<br />
										<span className="text-slate-300 italic ml-6">
											{text(
												"E.g) In 5th round, the max number of cards you can summon is equal to 5.",
												"예) 5라운드에는 최대 5장의 카드를 소환해 둘 수 있습니다.",
											)}
										</span>
									</li>
									<li className="my-2 text-green-400">
										{text(
											"IMPORTANT: You cannot have more summoned cards that the current round number. You may",
											"중요: 현재 라운드 수보다 많은 소환 카드를 보유할 수 없습니다. 새 카드를 위한 공간을 만들려면",
										)}{" "}
										<span
											className="underline cursor-pointer"
											data-jump="remove-card"
											onClick={handleBookmarkClick}
										>
											{text("remove a card", "카드를 제거")}
										</span>{" "}
										{text(
											"from your area to make space for a new card.",
											"할 수 있습니다.",
										)}
									</li>
								</p>

								<PlayerArea
									player={player}
									isSelf={true}
									isMyTurn={true}
									phase={"hunting"}
									round={mockGameState.round}
									gameStatus={"in-progress"}
									isHost={true}
									isReady={true}
								/>
								<p className="text-slate-200 mb-4 mt-2">
									{text(
										"This is how your area looks like in game (",
										"게임에서 내 구역은 다음처럼 보입니다 (",
									)}
									<span className="italic">
										{text(
											"hover over cards to see their information",
											"카드에 마우스를 올리면 정보를 볼 수 있습니다",
										)}
									</span>
									)
								</p>
								<ul className="list-disc list-inside text-slate-300 mb-8 ml-6">
									<li className="my-2">
										{text("Your", "내")}{" "}
										<b className="text-slate-200">
											{text("current score", "현재 점수")}
										</b>
										{text(" and", "와")}{" "}
										<b className="text-slate-200">
											{text("number of", "보유한")}{" "}
											<span
												className="underline cursor-pointer"
												onClick={handleBookmarkClick}
												data-jump="magic-stones"
											>
												{text("magic stones", "마법석")}
											</span>
										</b>{" "}
										{text(
											"are displayed on top left below your username.",
											"수는 사용자 이름 아래 왼쪽 위에 표시됩니다.",
										)}
										<p className="text-slate-300/80 italic ml-8 mt-1">
											{text(
												"You can also see current values of your magic stones and total value of your magic stones. (This includes bonus from card effects)",
												"마법석의 현재 값과 총값도 볼 수 있습니다. 카드 효과 보너스가 포함됩니다.",
											)}
										</p>
									</li>
									<li className="my-2">
										{text("Your", "내")}{" "}
										<b className="text-slate-200">
											{text("summoned cards", "소환 카드")}
										</b>
										{text(
											" are displayed on the left indicated with current number of summoned cards and max number of summoned cards for current round.",
											"는 왼쪽에 표시되며, 현재 소환 카드 수와 이번 라운드의 최대 소환 카드 수가 함께 표시됩니다.",
										)}
									</li>
									<li className="my-2">
										{text("Your", "내")}{" "}
										<b className="text-slate-200">
											{text("hand cards", "손패")}
										</b>
										{text(
											" are displayed on the right. These cards are",
											"는 오른쪽에 표시됩니다. 이 카드는 상대에게",
										)}{" "}
										<b className="text-slate-200">{text("HIDDEN", "비공개")}</b>
										{text(" from your opponent.", "입니다.")}
									</li>
								</ul>
								{/* End of Area Section */}

								<hr className="border-slate-400/80 my-6" />

								{/* How to Play Section */}
								<li className="text-xl font-semibold text-white my-8">
									{text("How to Play", "게임 방법")}
								</li>
								<p className="text-slate-300 mb-4">
									{text(
										"The game is played over several rounds (max 10 rounds). Each round is divided into 3 phases.",
										"게임은 여러 라운드에 걸쳐 진행되며 최대 10라운드까지 진행됩니다. 각 라운드는 3단계로 나뉩니다.",
									)}
								</p>
								<p className="text-slate-100 text-[30px] mb-4">
									<span
										className="cursor-pointer"
										data-jump="hunting-phase"
										onClick={handleBookmarkClick}
									>
										{text("Hunting", "사냥")}
									</span>{" "}
									<i className="fa-solid fa-arrow-right text-lg mx-1 align-middle" />{" "}
									<span
										className="cursor-pointer"
										data-jump="action-phase"
										onClick={handleBookmarkClick}
									>
										{text("Action", "행동")}
									</span>{" "}
									<i className="fa-solid fa-arrow-right text-lg mx-1 align-middle" />{" "}
									<span
										className="cursor-pointer"
										data-jump="resolution-phase"
										onClick={handleBookmarkClick}
									>
										{text("Resolution", "환기")}
									</span>
								</p>

								<ol className="list-decimal list-inside text-slate-300 mb-4 ml-6">
									{/* Hunting Phase */}
									<li className="text-[20px]" id="hunting-phase">
										{text("Hunting Phase", "사냥 단계")}
									</li>
									<p className="text-slate-300 mb-2 mt-2">
										{text(
											"At the beginning of each round, as many cards as twice the number of players are drawn from the draw pile.",
											"각 라운드가 시작될 때 플레이어 수의 2배만큼 카드를 덱에서 공개합니다.",
										)}
									</p>
									<p className="text-slate-300/80 mb-4 ml-4">
										{text(
											"If the draw pile runs out, the discarded pile will be shuffled and reused.",
											"덱이 떨어지면 버린 카드 더미를 섞어 다시 사용합니다.",
										)}
									</p>
								</ol>

								<GameBoard
									zones={mockGameState.boardZones}
									drawPileCount={mockGameState.drawPileCount}
									discardPileCount={mockGameState.discardPileCount}
									myPlayerColor={player.color}
									myUserId={player.id}
									players={mockGameState.players}
									boardMarkers={mockGameState.boardMarkers}
									phase={mockGameState.phase}
									activeHunterUserId={player2.id}
									isMyTurn={false}
								/>

								<p className="text-slate-300 text-sm mb-4 ml-6">
									{text(
										"*Example - 8 cards revealed in a 4-player game. Purple player has hunted",
										"*예시 - 4인 게임에서는 카드 8장이 공개됩니다. 보라 플레이어는 불 속성의",
									)}{" "}
									<b className="text-slate-200">{text("Agni", "아그니")}</b>
									{text(
										" from fire family and placed a marker on it.",
										"를 사냥해 그 위에 마커를 놓았습니다.",
									)}
								</p>

								<ol className="list-decimal list-inside text-slate-300 mb-4 ml-6">
									<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
										<li className="text-slate-300 mb-4 mt-2">
											{text(
												"Starting from the first player, each player chooses a card and places their player marker on it to",
												"선 플레이어부터 각 플레이어는 카드를 하나 선택하고 자신의 마커를 놓아",
											)}{" "}
											<b className="text-slate-200">
												{text('"hunt"', '"사냥"')}
											</b>
											{text(
												" it. Players may not choose a card if there is already a player marker on it.",
												"합니다. 이미 플레이어 마커가 놓인 카드는 선택할 수 없습니다.",
											)}
										</li>
										<li className="text-slate-300 mb-4 mt-2">
											{text(
												"Then, from the last player, each player chooses a second card and places their player marker on it.",
												"그다음 마지막 플레이어부터 각 플레이어가 두 번째 카드를 선택해 마커를 놓습니다.",
											)}{" "}
											<span className="text-green-400">
												{text("The order is", "순서는")}{" "}
												<b>{text("snake-draft", "스네이크 드래프트")}</b>
												{text(
													" style such that last player chooses two cards consecutively and the first player chooses their second card at the end.",
													" 방식입니다. 마지막 플레이어가 두 장을 연속으로 고르고, 선 플레이어는 마지막에 두 번째 카드를 고릅니다.",
												)}
											</span>
										</li>
									</ul>
									{/* End of Hunting Phase */}

									{/* Action Phase */}
									<li className="text-[20px]" id="action-phase" value={2}>
										{text("Action Phase", "행동 단계")}
									</li>

									<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
										<p className="text-slate-300 mb-4 mt-2">
											{text(
												"After all players have placed their markers, the hunting phase ends and the action phase begins. Starting from the first player, each player can take as many actions as desired during their turn.",
												"모든 플레이어가 마커를 놓으면 사냥 단계가 끝나고 행동 단계가 시작됩니다. 선 플레이어부터 각 플레이어는 자신의 턴에 원하는 만큼 행동할 수 있습니다.",
											)}
										</p>
										<li className="text-slate-300 mb-4 mt-2">
											{text(
												"Players can take the following actions in any order:",
												"플레이어는 다음 행동을 원하는 순서로 할 수 있습니다:",
											)}
											<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
												<li className="text-slate-300 mb-4 mt-2">
													<b
														className="text-slate-200 cursor-pointer underline"
														data-jump="sell-card"
														onClick={handleBookmarkClick}
													>
														{text("Sell:", "판매:")}
													</b>{" "}
													{text(
														"Sell a card from your hunted cards for its stone value.",
														"사냥한 카드 중 하나를 판매해 해당 마법석을 얻습니다.",
													)}
												</li>
												<li className="text-slate-300 mb-4 mt-2">
													<b
														className="text-slate-200 cursor-pointer underline"
														data-jump="tame-card"
														onClick={handleBookmarkClick}
													>
														{text("Tame:", "길들이기:")}
													</b>{" "}
													{text(
														"Tame a card on the board that you have hunted and retrieve it to your hand.",
														"보드에서 사냥한 카드를 길들여서 손패로 가져옵니다.",
													)}
												</li>
												<li className="text-slate-300 mb-4 mt-2">
													<b
														className="text-slate-200 cursor-pointer underline"
														data-jump="summon-card"
														onClick={handleBookmarkClick}
													>
														{text("Summon:", "소환:")}
													</b>{" "}
													{text(
														"Summon a card from your hand to your area by paying its summoning cost.",
														"소환 비용을 지불하고 손패의 카드를 자신의 구역에 소환합니다.",
													)}
												</li>
												<li className="text-slate-300 mb-4 mt-2">
													<b
														className="text-slate-200 cursor-pointer underline"
														data-jump="remove-card"
														onClick={handleBookmarkClick}
													>
														{text("Remove:", "제거:")}
													</b>{" "}
													{text(
														"Remove a card from your area to free up space for summoning.",
														"소환 공간을 만들기 위해 자신의 구역에서 카드를 제거합니다.",
													)}
												</li>
											</ul>
										</li>
										<li className="text-slate-300 mb-2 mt-2">
											{text(
												"Once player is done with their actions, the player must click",
												"행동을 마친 플레이어는 플레이어 구역 아래쪽의",
											)}{" "}
											<button className="text-xs py-1.5 px-4 rounded-lg bg-amber-600/80 hover:bg-amber-600 border border-amber-500/70 text-white font-semibold transition-colors cursor-pointer mx-1">
												{text("End Turn", "턴 종료")}
											</button>
											{""}
											{text(
												"at the bottom of their player area.",
												"버튼을 눌러야 합니다.",
											)}
										</li>
										<b className="text-slate-200 ml-4">
											{text(
												"NOTE: Players can't end a turn while player marker is on a card; it MUST be retrieved by selling or taming that card.",
												"참고: 플레이어 마커가 카드 위에 남아 있으면 턴을 종료할 수 없습니다. 해당 카드를 판매하거나 길들여서 반드시 회수해야 합니다.",
											)}
										</b>
									</ul>
								</ol>

								<p className="text-slate-300 text-xl font-bold mb-4 mt-8">
									{text(
										"Game Board example during action phase",
										"행동 단계의 게임 보드 예시",
									)}
								</p>
								<GameBoard
									zones={mockActionGameState.boardZones}
									drawPileCount={mockActionGameState.drawPileCount}
									discardPileCount={mockActionGameState.discardPileCount}
									myPlayerColor={player.color}
									myUserId={player.id}
									players={mockActionGameState.players}
									boardMarkers={mockActionGameState.boardMarkers}
									phase={mockActionGameState.phase}
									activeHunterUserId={player2.id}
									isMyTurn={true}
								/>
								<ol className="list-decimal list-inside text-slate-300 mb-4 ml-6">
									<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
										{/* Action Phase - sell a card */}
										<p
											className="text-slate-300 text-xl font-bold my-4"
											id="sell-card"
										>
											{text("Sell a card", "카드 판매")}
										</p>
										<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
											<li className="text-slate-300 mb-4 mt-2">
												{text(
													"When player chooses to sell a card, the card is discarded and the player immediately receives",
													"플레이어가 카드를 판매하면 그 카드는 버려지고 즉시",
												)}{" "}
												<span
													className="cursor-pointer underline"
													onClick={handleBookmarkClick}
													data-jump="magic-stones"
												>
													{text("magic stones", "마법석")}
												</span>{" "}
												{text(
													"by the card's family.",
													"을 카드 속성에 따라 얻습니다.",
												)}
											</li>
											<div className="flex items-center gap-1 mb-2 flex-wrap justify-start">
												<div>
													<div className="sprite fire-cards-header align-middle mx-1 x50" />
													<p className="text-slate-300 text-center">
														{text(
															"Fire cards -> 3 red stones",
															"불 카드 -> 빨간 마법석 3개",
														)}
													</p>
												</div>
												<div>
													<div className="sprite water-cards-header align-middle mx-1 x50" />
													<p className="text-slate-300 text-center">
														{text(
															"Water cards -> 1 blue stone",
															"물 카드 -> 파란 마법석 1개",
														)}
													</p>
												</div>
												<div>
													<div className="sprite earth-cards-header align-middle mx-1 x50" />
													<p className="text-slate-300 text-center">
														{text(
															"Earth cards -> 4 red stones",
															"대지 카드 -> 빨간 마법석 4개",
														)}
													</p>
												</div>
												<div>
													<div className="sprite wind-cards-header align-middle mx-1 x50" />
													<p className="text-slate-300 text-center">
														{text(
															"Wind cards -> 1 red, 1 blue stones",
															"바람 카드 -> 빨간 마법석 1개, 파란 마법석 1개",
														)}
													</p>
												</div>
												<div>
													<div className="sprite dragon-cards-header align-middle mx-1 x50" />
													<p className="text-slate-300 text-center">
														{text(
															"Dragon cards -> 1 purple stone",
															"용 카드 -> 보라 마법석 1개",
														)}
													</p>
												</div>
											</div>
											<li className="text-green-400 mb-4 mt-2">
												{text(
													"REMINDER: You cannot have more than 4 magic stones, regardless of their type(s).",
													"주의: 종류와 관계없이 마법석은 4개보다 많이 보유할 수 없습니다.",
												)}
											</li>
										</ul>
										{/* End of Action Phase - sell a card */}

										{/* Action Phase - tame a card */}
										<p
											className="text-slate-300 text-xl font-bold my-4"
											id="tame-card"
										>
											{text("Tame a card", "카드 길들이기")}
										</p>
										<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
											<li className="text-slate-300 mb-4 mt-2">
												{text(
													"Tamed card is retrieved to player's hand and becomes hidden from other players.",
													"길들인 카드는 플레이어의 손패로 들어가며 다른 플레이어에게 보이지 않습니다.",
												)}
											</li>
											<li className="text-green-400 mb-4 mt-2">
												{text(
													"REMINDER: There is no hand limit.",
													"주의: 손패 제한은 없습니다.",
												)}
											</li>
										</ul>
										{/* End of Action Phase - tame a card */}
									</ul>
								</ol>

								<p className="text-slate-300 text-xl font-bold mb-4 mt-8">
									{text(
										"Player Area example during action phase",
										"행동 단계의 플레이어 구역 예시",
									)}
								</p>
								<PlayerArea
									player={player}
									isSelf={true}
									isMyTurn={true}
									phase={"action"}
									round={mockGameState.round}
									gameStatus={"in-progress"}
									isHost={true}
									isReady={true}
								/>
								<ol className="list-decimal list-inside text-slate-300 mb-4 ml-6">
									<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
										{/* Action Phase - summon a card */}
										<p
											className="text-slate-300 text-xl font-bold my-4"
											id="summon-card"
										>
											{text("Summon a Card", "카드 소환")}
										</p>
										<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
											<li className="text-slate-300 mb-4 mt-2">
												{text("If your", "내")}{" "}
												<span
													className="cursor-pointer underline"
													onClick={handleBookmarkClick}
													data-jump="player-area"
												>
													{text("area", "구역")}
												</span>{" "}
												{text(
													"is full, you cannot summon a card unless you remove a card from your area first.",
													"이 가득 찼다면 먼저 구역의 카드를 제거하지 않는 한 새 카드를 소환할 수 없습니다.",
												)}
											</li>
											<li className="text-green-400 mb-4 mt-2">
												{text(
													"IMPORTANT: The number of areas you have is equal to the number of the current round.",
													"중요: 보유할 수 있는 구역 카드 수는 현재 라운드 수와 같습니다.",
												)}
											</li>
											<li className="text-slate-300 mb-4 mt-2">
												{text(
													"Pay as many magic stones as required by the card's summoning cost to summon into your area.",
													"카드의 소환 비용 이상으로 마법석을 지불해 자신의 구역에 소환합니다.",
												)}
											</li>
											<li className="text-slate-300 mb-4 mt-2">
												{text(
													"Even if you pay more than the cost, you don't get any change.",
													"비용보다 더 많이 지불해도 거스름은 받지 않습니다.",
												)}
											</li>
											<li className="text-slate-300 mb-4 mt-2">
												{text(
													"You can only summon one card at a time, even if there's remaining value from magic stones that you paid. You can summon another card by paying its cost again with other magic stones.",
													"지불한 마법석 값이 남더라도 한 번에 한 장만 소환할 수 있습니다. 다른 마법석으로 다시 비용을 지불하면 다른 카드를 소환할 수 있습니다.",
												)}
												<p className="text-slate-300/80 italic ml-6 mt-1">
													{text("You can try summoning a card from", "위의")}{" "}
													<b>
														{text("Player Area example", "플레이어 구역 예시")}
													</b>
													{text(
														" above and see how cost payment works.",
														"에서 카드를 소환해 비용 지불이 어떻게 작동하는지 확인할 수 있습니다.",
													)}
												</p>
											</li>
											<li className="text-slate-300 mb-4 mt-2 font-bold">
												{text(
													"NOTE: The cost of the card can be reduced by card effects, and these effects can stack. However, the cost cannot be reduced below 0.",
													"참고: 카드 비용은 카드 효과로 감소할 수 있고, 이러한 효과는 중첩될 수 있습니다. 단, 비용은 0보다 낮아질 수 없습니다.",
												)}
											</li>
											<li className="text-slate-300 mb-4 mt-2">
												{text(
													"Resolve the Instant effect",
													"소환한 카드에 즉발 효과가 있다면",
												)}
												<div className="sprite description-instant inline-block align-middle mx-1" />
												{text(
													"of the summoned card, if any. If instant effect cannot be resolved immediately, player cannot summon that card.",
													"그 효과를 발동합니다. 즉발 효과를 바로 발동할 수 없다면 그 카드는 소환할 수 없습니다.",
												)}
											</li>
										</ul>
										{/* End of Action Phase - summon a card */}
										{/* Action Phase - remove a card */}
										<p
											className="text-slate-300 text-xl font-bold my-4"
											id="remove-card"
										>
											{text("Remove a Card", "카드 제거")}
										</p>
										<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
											<li className="text-slate-300 mb-4 mt-2">
												{text(
													"Discards a summoned card from a player's own area",
													"플레이어 자신의 구역에 있는 소환 카드를 버립니다.",
												)}
											</li>
											<li className="text-slate-300 mb-4 mt-2">
												{text(
													"The cost required to remove a card is equal to the number of current round.",
													"카드를 제거하는 데 필요한 비용은 현재 라운드 수와 같습니다.",
												)}
												<p className="text-slate-300/80 italic ml-6 mt-1">
													{text("You can try removing a card in", "위의")}{" "}
													<b>
														{text("Player Area example", "플레이어 구역 예시")}
													</b>
													{text(
														" above and see it costs 5 in 5th round",
														"에서 카드를 제거해 5라운드에는 비용이 5임을 확인할 수 있습니다.",
													)}
												</p>
											</li>
										</ul>
									</ul>
									{/* End of Action Phase */}

									{/* Resolution Phase */}
									<li className="text-[20px]" id="resolution-phase" value={3}>
										{text("Resolution Phase", "환기 단계")}
									</li>
									<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
										<div className="flex items-center gap-1 mb-2 mt-3">
											<div className="sprite description-active align-middle mx-1 x150" />
											<p className="text-slate-300 text-start ml-2">
												{text(
													"From the first player, each player takes turns to resolve the active effects of summoned cards.",
													"선 플레이어부터 각 플레이어는 차례대로 소환 카드의 환기 효과를 발동합니다.",
												)}
											</p>
										</div>
										<li className="text-slate-300 mb-4 mt-2">
											{text(
												"Active effect is triggered once per round during resolution phase.",
												"환기 효과는 환기 단계 동안 라운드마다 한 번 사용할 수 있습니다.",
											)}
										</li>
										<li className="text-slate-300 mb-4 mt-2">
											{text(
												"Players can choose to activate in any order they prefer.",
												"플레이어는 원하는 순서로 효과를 발동할 수 있습니다.",
											)}
											<p className="text-slate-300/80 italic ml-6 mt-1">
												{text(
													"TIP: Order of activation can be crucial in maximizing as they can chain effectively with one another in specific order.",
													"팁: 특정 순서로 효과를 연결하면 효율이 크게 달라질 수 있으므로 발동 순서가 중요합니다.",
												)}
											</p>
										</li>
										<li className="text-slate-300 mb-4 mt-2">
											{text(
												"If the triggering effect is not resolved, the triggered effect is not activated and is skipped.",
												"발동 조건이나 효과를 해결할 수 없다면 해당 효과는 발동하지 않고 건너뜁니다.",
											)}
										</li>
										<li className="text-slate-300 mb-4 mt-2">
											{text(
												"Once player has activated all active effects of summoned cards, the next player takes their turn.",
												"플레이어가 소환 카드의 환기 효과를 모두 사용하면 다음 플레이어가 차례를 진행합니다.",
											)}
										</li>
									</ul>
									{/* End of Resolution Phase */}
								</ol>
								{/* End of How to Play Section */}
								<p className="text-slate-300 text-xl font-bold mb-4 mt-8">
									{text(
										"Player Area example during resolution phase",
										"환기 단계의 플레이어 구역 예시",
									)}
								</p>
								<PlayerArea
									player={player}
									isSelf={true}
									isMyTurn={true}
									phase={"resolution"}
									round={mockGameState.round}
									gameStatus={"in-progress"}
									isHost={true}
									isReady={true}
								/>

								<hr className="border-slate-400/80 my-6" />

								{/* Game End Section */}
								<li className="text-xl font-semibold text-white my-8">
									{text("End of Game and Victory", "게임 종료와 승리")}
								</li>
								<p className="text-slate-300 font-bold mb-4 mt-8">
									{text(
										"If the end game condition has been met at the end of the round, the game ends.",
										"라운드 종료 시 게임 종료 조건이 충족되면 게임이 끝납니다.",
									)}
									<br />
									{text(
										"There are two kinds of end game conditions:",
										"게임 종료 조건은 두 가지입니다:",
									)}
								</p>
								<ul className="list-disc list-inside text-slate-300 mb-4 ml-6">
									<li className="text-slate-300 mb-2 mt-2">
										{text(
											"Any player has a score of 60 or more at the end of the round.",
											"라운드 종료 시 어떤 플레이어든 60점 이상입니다.",
										)}
									</li>
									<li className="text-slate-300 mb-2 mt-2">
										{text(
											"Or, the 10th round ends.",
											"또는 10라운드가 끝납니다.",
										)}
									</li>
								</ul>

								{/* Gameover Modal example */}
								<div className="relative bg-slate-900 border border-slate-600/80 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
									{/* Header */}
									<div className="px-6 py-4 border-b border-slate-700/60 flex items-center justify-between">
										<h2 className="text-white font-bold text-lg">
											{text("Game Over", "게임 종료")}
										</h2>
										<button className="text-slate-400 hover:text-white transition-colors cursor-pointer">
											<i className="fa-solid fa-xmark" />
										</button>
									</div>

									{/* Rankings */}
									<div className="px-6 py-4 flex flex-col gap-3">
										{ranked.map((p) => {
											const medal = RANK_MEDAL[p.rank] ?? `#${p.rank}`;
											const rankLabel = ko
												? `${p.rank}위`
												: p.rank === 1
													? "1st"
													: p.rank === 2
														? "2nd"
														: p.rank === 3
															? "3rd"
															: `${p.rank}th`;

											return (
												<div
													key={p.id}
													className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-4"
												>
													{/* Top row: rank + avatar + name + score */}
													<div className="flex items-center gap-3 mb-3">
														<span className="text-xl w-5 text-center flex-shrink-0">
															{medal}
														</span>
														<span className="text-slate-300 text-xs uppercase tracking-wider flex-shrink-0">
															{rankLabel}
														</span>
														<PlayerAvatar color={p.color} size={28} />
														<span className="text-white font-semibold text-sm flex-1 truncate">
															{p.username}
														</span>
														<div className="text-right flex-shrink-0">
															<span className="text-yellow-300 font-bold text-lg">
																{p.score}
															</span>
															<span className="text-slate-400 text-xs ml-1">
																{text("pts", "점")}
															</span>
														</div>
													</div>

													{/* Summoned cards */}
													<div>
														<span className="text-slate-500 text-[10px] uppercase tracking-wider block mb-2">
															{text("Summoned", "소환 카드")} (
															{p.summonedCards.length})
														</span>
														{p.summonedCards.length === 0 ? (
															<span className="text-slate-600 text-xs">
																{text("None", "없음")}
															</span>
														) : (
															<div className="flex flex-wrap gap-1.5">
																{p.summonedCards.map((card) => (
																	<CardImage
																		key={card.id}
																		card={card}
																		width={56}
																		height={82}
																	/>
																))}
															</div>
														)}
													</div>
												</div>
											);
										})}
									</div>

									{/* Footer */}
									<div className="px-6 py-4 border-t border-slate-700/60 flex justify-end">
										<button className="px-5 py-2 bg-slate-700 hover:bg-slate-600 border border-slate-600/70 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
											{text("Close", "닫기")}
										</button>
									</div>
								</div>
								{/* End of Gameover Modal example */}

								<p className="text-slate-300 mb-4 mt-4">
									{text(
										"At the end of the game, player with the highest score wins. If there is a tie, the player with more summoned cards wins. If there's still a tie, then the tied players share the victory.",
										"게임 종료 시 점수가 가장 높은 플레이어가 승리합니다. 동점이면 소환 카드가 더 많은 플레이어가 승리합니다. 그래도 동점이면 해당 플레이어들이 공동 승리합니다.",
									)}
								</p>
								<p className="text-slate-300/80 mb-4 ml-6">
									{text("Note that even if", "예를 들어")}{" "}
									<b>{text("Player 3", "플레이어 3")}</b>
									{text(" and", "과")} <b>{text("Player 2", "플레이어 2")}</b>
									{text(" have the same score,", "가 같은 점수라도")}{" "}
									<b>{text("Player 2", "플레이어 2")}</b>
									{text(" wins because", "가 승리합니다. 왜냐하면")}{" "}
									<b>{text("Player 2", "플레이어 2")}</b>
									{text(" has more summoned cards than", "가")}{" "}
									<b>{text("Player 3", "플레이어 3")}</b>
									{text(".", "보다 소환 카드가 더 많기 때문입니다.")}
								</p>

								{/* End of Game End Section */}

								<hr className="border-slate-400/80 my-6" />

								{/* Card Repo - All Cards */}
								<li
									className="text-xl font-semibold text-white my-8"
									id="all-cards"
								>
									{text("Card Repository", "카드 목록")}
								</li>
								<p className="text-slate-300 mb-4">
									{text(
										"Here you can find all the cards in the game sorted by their family. You can hover on each card to see its details and effects.",
										"게임의 모든 카드를 속성별로 정렬해 볼 수 있습니다. 각 카드에 마우스를 올리면 세부 정보와 효과를 확인할 수 있습니다.",
									)}
								</p>
								<div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-5 gap-2">
									{Object.values(CardRepo).map((card) => (
										<div className="flex flex-col items-center" key={card.id}>
											<CardImage card={card} width={120} height={180} />
										</div>
									))}
								</div>
							</ul>
						</div>
					</div>
				</main>
			</div>
		</div>
	);
}
