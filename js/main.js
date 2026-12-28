import { initializeSearch } from "./search.js";
import { initializeGame } from "./game.js";

initializeSearch();
initializeGame().catch((error) => {
	console.error("Could not start a new game.", error);
});
