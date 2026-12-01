import type { Route } from "./+types/ruleBook";
import { useUser } from "../contexts/UserContext";
import AppHeader from "~/components/AppHeader";
import { RuleBookContent } from "~/components/RuleBookContent";
import { CardRepository } from "~/components/CardRepository";

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "How to Play - Vale of Eternity" },
		{
			name: "description",
			content: "How to Play Vale of Eternity — game rules and interface guide",
		},
	];
}

export default function RuleBook() {
 const { user } = useUser();
 if (!user) return null;
 return (
  <div className="voe-background fixed inset-0 bg-cover bg-center bg-no-repeat overflow-y-auto">
   <div className="fixed inset-0 bg-black/50 pointer-events-none" />
   <div className="relative min-h-screen flex flex-col">
    <AppHeader />
    <RuleBookContent />
    <div className="mx-auto w-full max-w-screen-2xl p-5"><CardRepository /></div>
   </div>
  </div>
 );
}
