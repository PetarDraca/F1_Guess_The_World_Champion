import { initializeSearch } from "./search.js";
import { initializeGame } from "./game.js";
import { initializeGuessHistory } from "./guess-history.js";

const addGuess = initializeGuessHistory();
initializeSearch(addGuess);
initializeGame().catch((error) => {
	console.error("Could not start a new game.", error);
});
