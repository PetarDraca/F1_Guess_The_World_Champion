import { initializeSearch } from "./search.js";
import { initializeGame } from "./game.js";
import { initializeGuessHistory } from "./guess-history.js";
import { initializeComparison } from "./comparison.js";
import { initializeRules } from "./rules.js";

initializeRules();

async function initializePage() {
	const targetChampion = await initializeGame();
	const compareGuess = await initializeComparison(targetChampion);
	const addGuess = initializeGuessHistory(compareGuess, targetChampion);
	await initializeSearch(addGuess);
}

initializePage().catch((error) => {
	const searchStatus = document.querySelector("#search-status");
	if (searchStatus) {
		searchStatus.textContent = "Game data could not be loaded.";
		searchStatus.hidden = false;
	}
	console.error("Could not start a new game.", error);
});
