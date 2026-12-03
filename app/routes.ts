import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/signIn.tsx"),
    route("lobby", "routes/lobby.tsx"),
    route("rule-book", "routes/ruleBook.tsx"),
    route("card-repository", "routes/cardRepository.tsx"),
    route("game-room/:roomId", "routes/gameRoom.tsx"),
    route("sprites-test", "routes/spritesTest.tsx"),
] satisfies RouteConfig;
