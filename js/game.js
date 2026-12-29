import { loadChampions } from "./champion-data.js";

function selectRandomChampion(champions, random = Math.random) {
	if (!Array.isArray(champions) || champions.length === 0) {
		throw new Error("Cannot select a champion from an empty list.");
	}

	const randomIndex = Math.floor(random() * champions.length);
	return champions[randomIndex];
}

export async function initializeGame() {
	return selectRandomChampion(await loadChampions());
}