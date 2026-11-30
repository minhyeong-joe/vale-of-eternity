import { useNavigate, useLocation } from "react-router";
import { useEffect, type ReactNode } from "react";
import { useUser } from "./contexts/UserContext";

export function AuthGuard({ children }: { children: ReactNode }) {
	const { user, authReady } = useUser();
	const navigate = useNavigate();
	const { pathname } = useLocation();

	useEffect(() => {
		if (!authReady) return;
		if (!user && pathname !== "/") {
			navigate("/", { replace: true });
		} else if (user && pathname === "/") {
			navigate("/lobby", { replace: true });
		}
	}, [authReady, user, pathname, navigate]);

	if (!authReady) return null;

	return <>{children}</>;
}
