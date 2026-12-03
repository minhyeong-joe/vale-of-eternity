import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { NavLink } from "react-router";
import { useI18n } from "~/i18n";
import { UserSettings } from "./UserSettings";

const navigation = [
	{ to: "/lobby", label: "lobby", icon: "fa-house" },
	{ to: "/rule-book", label: "ruleBook", icon: "fa-book" },
	{ to: "/card-repository", label: "cardRepository", icon: "fa-layer-group" },
] as const;

export default function AppHeader() {
	const { t } = useI18n();
	const [menuOpen, setMenuOpen] = useState(false);
	const [dropdownTop, setDropdownTop] = useState(0);
	const headerRef = useRef<HTMLElement>(null);
	const dropdownRef = useRef<HTMLDivElement>(null);

	const closeMenu = useCallback(() => setMenuOpen(false), []);

	const handleMenuToggle = useCallback(() => {
		if (!menuOpen && headerRef.current) {
			setDropdownTop(headerRef.current.getBoundingClientRect().bottom);
		}
		setMenuOpen((prev) => !prev);
	}, [menuOpen]);

	useEffect(() => {
		if (!menuOpen) return;
		const handleClick = (e: MouseEvent) => {
			const target = e.target as Node;
			if (
				headerRef.current?.contains(target) ||
				dropdownRef.current?.contains(target)
			) return;
			closeMenu();
		};
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") closeMenu();
		};
		document.addEventListener("mousedown", handleClick);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handleClick);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [menuOpen, closeMenu]);

	return (
		<>
			<header
				ref={headerRef}
				className="relative z-10 bg-slate-900/80 backdrop-blur-sm border-b border-slate-700/50 px-4 py-2.5 grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3"
			>
				<h1 className="title-glow col-span-2 col-start-1 row-start-1 min-w-0 text-2xl font-bold text-white lg:col-span-1">
					Vale of Eternity
				</h1>

				<nav className="col-span-3 col-start-1 row-start-2 hidden items-center justify-center gap-6 sm:flex lg:col-span-1 lg:col-start-2 lg:row-start-1">
					{navigation.map(({ to, label, icon }) => (
						<NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap transition-colors hover:text-white ${isActive ? "text-white" : "text-slate-400"}`}>
							<i className={`fa-solid ${icon} mr-2`} aria-hidden="true" />
							{t(label)}
						</NavLink>
					))}
				</nav>

				<div className="col-start-3 row-start-1 hidden min-w-0 items-center justify-end gap-3 sm:flex">
					<UserSettings />
				</div>

				<button
					onClick={handleMenuToggle}
					className="col-start-3 row-start-1 justify-self-end sm:hidden flex items-center justify-center w-8 h-8 text-slate-400 hover:text-white transition-colors duration-200 cursor-pointer"
					aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
					aria-expanded={menuOpen}
				>
					<i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"} text-lg`} />
				</button>
			</header>

			{menuOpen &&
				createPortal(
					<div
						ref={dropdownRef}
						className="fixed left-0 right-0 z-[9998] bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50"
						style={{ top: dropdownTop }}
					>
						<nav className="flex flex-col px-4 py-3 gap-1">
							{navigation.map(({ to, label, icon }) => (
								<NavLink key={to} to={to} onClick={closeMenu} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${isActive ? "bg-slate-700/50 text-white" : "text-slate-400 hover:bg-slate-700/30 hover:text-white"}`}>
									<i className={`fa-solid ${icon} w-4 text-center`} aria-hidden="true" />
									{t(label)}
								</NavLink>
							))}
							<div className="my-1 border-t border-slate-700/50" />
							<UserSettings inline />
						</nav>
					</div>,
					document.body,
				)}
		</>
	);
}
