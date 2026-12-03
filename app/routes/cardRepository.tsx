import AppHeader from "~/components/AppHeader";
import { CardRepository } from "~/components/CardRepository";
import { useUser } from "~/contexts/UserContext";

export function meta() {
	return [
		{ title: "Card Repository - Vale of Eternity" },
		{ name: "description", content: "Browse Vale of Eternity cards by family." },
	];
}

export default function CardRepositoryPage() {
	const { user } = useUser();
	if (!user) return null;

	return (
		<div className="voe-background fixed inset-0 overflow-y-auto bg-cover bg-center bg-no-repeat">
			<div className="pointer-events-none fixed inset-0 bg-black/50" />
			<div className="relative flex min-h-screen flex-col">
				<AppHeader />
				<main className="mx-auto w-full max-w-screen-2xl p-5">
					<CardRepository />
				</main>
			</div>
		</div>
	);
}
